const crypto = require('node:crypto');

const RESEND_ENDPOINT = 'https://api.resend.com/emails';

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}
function safeEqual(left, right) {
  if (!left || !right) return false;
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function formatDate(value) {
  if (!value) return 'Not specified';
  const date = new Date(value + 'T12:00:00');
  return Number.isNaN(date.getTime()) ? String(value) :
    date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}
function detailsHtml(rows) {
  return '<table style="border-collapse:collapse;width:100%;max-width:620px">' +
    rows.map(([label, value]) =>
      '<tr><th align="left" style="padding:9px;border-bottom:1px solid #eee;color:#765b3b">' +
      escapeHtml(label) + '</th><td style="padding:9px;border-bottom:1px solid #eee">' +
      escapeHtml(value || '—') + '</td></tr>'
    ).join('') + '</table>';
}
async function sendEmail({ apiKey, from, to, subject, html, replyTo, idempotencyKey }) {
  const response = await fetch(RESEND_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + apiKey,
      'Content-Type': 'application/json',
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {})
    },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({ from, to, subject, html, ...(replyTo ? { reply_to: replyTo } : {}) })
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error('Resend HTTP ' + response.status + (body.name ? ' (' + String(body.name).slice(0, 80) + ')' : ''));
  }
  const result = await response.json();
  if (!result.id) throw new Error('Resend did not return a message ID.');
  return result;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!safeEqual(req.headers['x-rockland-webhook-secret'], process.env.SUPABASE_WEBHOOK_SECRET)) {
    return res.status(401).json({ error: 'Unauthorized webhook.' });
  }

  const payload = req.body || {};
  const record = payload.record || payload.new || {};
  const oldRecord = payload.old_record || payload.old || {};
  const table = payload.table;
  const event = payload.type;
  if (payload.schema && payload.schema !== 'public') return res.status(400).json({ error: 'Unsupported database schema.' });
  if (!record.id || !['reservations', 'catering_inquiries'].includes(table) ||
      !['INSERT', 'UPDATE'].includes(event)) {
    return res.status(400).json({ error: 'Unsupported database event.' });
  }

  const isReservation = table === 'reservations';
  const isCatering = table === 'catering_inquiries';
  const isInsert = event === 'INSERT';
  // Resend retains successful idempotency keys for 24 hours. Prefer the
  // database event timestamp so Supabase webhook retries reuse the same key.
  const eventTimestamp = String(record.updated_at || record.created_at || '');
  const eventVersion = [eventTimestamp, String(record.status || 'insert')].join('/');
  const eventKey = [table, record.id, event.toLowerCase(), eventVersion].join('/').slice(0, 220);
  const approved = event === 'UPDATE' && oldRecord.status === 'pending' && record.status === 'confirmed';
  const rejected = event === 'UPDATE' && oldRecord.status === 'pending' &&
    (record.status === 'cancelled' || record.status === 'declined');

  // Ignore unrelated edits, and never email the customer on initial submission.
  if (event === 'UPDATE' && !approved && !rejected) {
    return res.status(200).json({ ok: true, ignored: true });
  }
  if (isCatering && isInsert && record.status !== 'pending') {
    return res.status(200).json({ ok: true, ignored: true });
  }

  const customerEmail = String(record.email || '').trim();
  const validCustomerEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail);
  const time = String(record.time_slot || '').slice(0, 5);
  const isReservationDecision = isReservation && (approved || rejected);
  const isCateringDecision = isCatering && (approved || rejected);
  const rows = isReservation ? [
    ['Guest', record.name], ['Date', formatDate(record.date)], ['Time', time],
    ['Party size', record.party_size], ['Phone', record.phone], ['Email', customerEmail],
    ['Special requests', record.special_requests],
    ['Status', approved ? 'Approved' : rejected ? 'Declined' : 'Pending approval']
  ] : [
    ['Name', record.name], ['Email', customerEmail], ['Phone', record.phone],
    ['Event date', formatDate(record.event_date)], ['Estimated guests', record.guest_count],
    ['Package', record.package_tier], ['Message', record.message], ['Package summary', record.summary],
    ['Status', approved ? 'Approved' : rejected ? 'Declined' : 'Pending approval']
  ];

  const kind = isReservation ? 'reservation' : 'catering inquiry';
  // New requests are surfaced through the staff dashboard's Supabase Realtime
  // subscriptions and browser notifications. Email is reserved for customer decisions.
  if (isInsert) {
    return res.status(200).json({ ok: true, dashboardNotification: 'realtime', customerEmailSent: false, event: 'pending_request', kind });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.NOTIFICATION_FROM_EMAIL;
  const replyTo = process.env.NOTIFICATION_REPLY_TO;
  if (!apiKey || !from) {
    return res.status(503).json({ error: 'Customer decision emails are not configured.' });
  }

  if (!validCustomerEmail) return res.status(200).json({ ok: true, ignored: true, reason: 'missing_valid_customer_email' });
  const tasks = [];

  if ((isReservationDecision || isCateringDecision) && validCustomerEmail) {
    let subject, html;
    if (approved && isReservation) {
      subject = 'Your Rockland Grub reservation is confirmed';
      html = '<p>Great news — your reservation at Rockland Grub has been approved.</p>' +
        detailsHtml([['Date', formatDate(record.date)], ['Time', time], ['Party size', record.party_size]]) +
        '<p>We look forward to welcoming you. If you need to make a change, call (845) 535-3580.</p>';
    } else if (rejected && isReservation) {
      subject = 'Update on your Rockland Grub reservation';
      html = '<p>Thank you for your reservation request. Unfortunately, we cannot accommodate it as requested.</p>' +
        '<p>Please call (845) 535-3580 and our team will be happy to help you find another time.</p>';
    } else if (approved) {
      subject = 'Your Rockland Grub event inquiry has been approved';
      html = '<p>Thank you for choosing Rockland Grub. Our team has approved your event inquiry and looks forward to helping you plan it.</p>' +
        detailsHtml([['Event date', formatDate(record.event_date)], ['Estimated guests', record.guest_count], ['Package', record.package_tier]]) +
        '<p>Our team will be in touch to confirm the remaining details. For questions, call (845) 535-3580.</p>';
    } else {
      subject = 'An update on your Rockland Grub event inquiry';
      html = '<p>Thank you for considering Rockland Grub for your event. Unfortunately, we are unable to approve this request as submitted.</p>' +
        '<p>We appreciate your interest. Please call (845) 535-3580 if you would like to discuss other dates or arrangements.</p>';
    }
    html += '<p style="margin-top:24px;color:#765b3b;font-size:13px">If you don\'t see this email in your inbox, please check your Spam or Junk folder.</p>';
    tasks.push(sendEmail({
      apiKey, from, to: customerEmail, subject, html, replyTo,
      idempotencyKey: 'rockland-customer/' + eventKey
    }));
  }

  const results = await Promise.allSettled(tasks);
  const failures = results.filter(result => result.status === 'rejected');
  if (failures.length) {
    console.error('[rockland-notifications] partial delivery failure:', failures.map(result => result.reason?.message));
    return res.status(502).json({ error: 'Email provider did not accept the notification.' });
  }
  const acceptedIds = results.map(result => result.value?.id).filter(Boolean);
  console.info('[rockland-notifications] Resend accepted', { kind, event: approved ? 'approved' : 'declined', ids: acceptedIds });
  return res.status(200).json({
    ok: true,
    ownerNotified: false,
    customerEmailSent: acceptedIds.length > 0,
    providerStatus: 'accepted',
    messageIds: acceptedIds,
    event: isInsert ? 'pending_request' : approved ? 'approved' : 'declined',
    kind
  });
};
