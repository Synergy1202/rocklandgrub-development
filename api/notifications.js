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
function formatTime(value) {
  const match = String(value || '').match(/^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/);
  if (!match) return 'Not specified';
  const hours = Number(match[1]);
  return `${hours % 12 || 12}:${match[2]} ${hours < 12 ? 'AM' : 'PM'}`;
}
function detailsHtml(rows) {
  return '<table role="presentation" style="border-collapse:collapse;width:100%;background:#fcf8f1;border:1px solid #e0d2bd;margin:22px 0">' +
    rows.map(([label, value]) =>
      '<tr><th align="left" scope="row" style="padding:13px 16px;border-bottom:1px solid #e4d8c7;color:#74542d;font-size:14px;font-weight:600">' +
      escapeHtml(label) + '</th><td style="padding:13px 16px;border-bottom:1px solid #e4d8c7;color:#302820;font-size:15px">' +
      escapeHtml(value || 'Not specified') + '</td></tr>'
    ).join('') + '</table>';
}
function brandedEmail(title, content) {
  return '<!doctype html><html lang="en"><body style="margin:0;background:#f6eddf;font-family:Arial,sans-serif;color:#302820">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6eddf"><tr><td align="center" style="padding:24px 12px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#fffdfa;border:1px solid #e0d2bd">' +
    '<tr><td align="center" style="padding:32px 24px 22px;border-top:5px solid #c39b6a;border-bottom:1px solid #e0d2bd">' +
    '<div style="font-family:Georgia,serif;font-size:39px;line-height:1;letter-spacing:5px;color:#302820;font-weight:bold">GRUB</div>' +
    '<div style="font-size:12px;letter-spacing:2px;color:#74542d;margin-top:10px">WEST NYACK, NY</div></td></tr>' +
    '<tr><td style="padding:28px 24px 30px;font-size:16px;line-height:1.65;color:#302820">' +
    '<h1 style="font-family:Georgia,serif;font-size:27px;line-height:1.2;margin:0 0 18px;color:#302820;font-weight:normal">' + escapeHtml(title) + '</h1>' +
    content + '<p style="margin:24px 0 0">Warmly,<br><strong>Chef Waree &amp; the Grub team</strong></p></td></tr>' +
    '<tr><td align="center" style="background:#f5ebdc;padding:22px;font-size:13px;line-height:1.65;color:#5f564a">' +
    '<strong>Rockland Grub</strong><br>719 West Nyack Rd, Suite #1<br>West Nyack, NY 10994<br><a href="tel:+18455353580" style="color:#74542d">(845) 535-3580</a></td></tr>' +
    '</table></td></tr></table></body></html>';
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
  const time = formatTime(record.time_slot);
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
    let subject, title, html;
    const greeting = record.name ? '<p>Hi ' + escapeHtml(String(record.name).trim().split(/\s+/)[0]) + ',</p>' : '<p>Hello,</p>';
    if (approved && isReservation) {
      subject = 'Your Rockland Grub reservation is confirmed';
      title = 'Your table is reserved';
      html = greeting + '<p>We’re delighted to have you at Grub. Your reservation is confirmed, and we look forward to cooking for you.</p>' +
        detailsHtml([['Date', formatDate(record.date)], ['Time', time], ['Party size', record.party_size]]) +
        '<p>We look forward to welcoming you. If you need to make a change, call (845) 535-3580.</p>';
    } else if (rejected && isReservation) {
      subject = 'Update on your Rockland Grub reservation';
      title = 'An update about your table';
      html = greeting + '<p>Thank you for choosing Grub. Unfortunately, we cannot accommodate your requested reservation on this occasion.</p>' +
        '<p>Please call (845) 535-3580 and our team will be happy to help you find another time.</p>';
    } else if (approved) {
      subject = 'Your Rockland Grub event inquiry has been approved';
      title = 'Let’s plan your event at Grub';
      html = greeting + '<p>We’re happy to let you know that we have approved your private event inquiry. We look forward to helping you bring your guests together.</p>' +
        detailsHtml([['Event date', formatDate(record.event_date)], ['Estimated guests', record.guest_count], ['Package', record.package_tier]]) +
        '<p>Our team will be in touch to confirm the remaining details. For questions, call (845) 535-3580.</p>';
    } else {
      subject = 'An update on your Rockland Grub event inquiry';
      title = 'An update on your private event';
      html = greeting + '<p>Thank you for thinking of Grub for your special gathering. Unfortunately, we are unable to approve this request as submitted.</p>' +
        '<p>We appreciate your interest. Please call (845) 535-3580 if you would like to discuss other dates or arrangements.</p>';
    }
    html = brandedEmail(title, html);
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
