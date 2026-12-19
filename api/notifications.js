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
async function sendEmail({ apiKey, from, to, subject, html, replyTo }) {
  const response = await fetch(RESEND_ENDPOINT, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to, subject, html, ...(replyTo ? { reply_to: replyTo } : {}) })
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || 'Email provider rejected the notification.');
  }
  return response.json();
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!safeEqual(req.headers['x-rockland-webhook-secret'], process.env.SUPABASE_WEBHOOK_SECRET)) {
    return res.status(401).json({ error: 'Unauthorized webhook.' });
  }
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.NOTIFICATION_FROM_EMAIL;
  const ownerEmail = process.env.OWNER_NOTIFICATION_EMAIL;
  if (!apiKey || !from || !ownerEmail) {
    return res.status(503).json({ error: 'Email notifications are not configured.' });
  }

  const payload = req.body || {};
  const record = payload.record || payload.new || {};
  const oldRecord = payload.old_record || payload.old || {};
  const table = payload.table;
  const event = payload.type;
  if (!record.id || !['reservations', 'catering_inquiries'].includes(table) ||
      !['INSERT', 'UPDATE'].includes(event)) {
    return res.status(400).json({ error: 'Unsupported database event.' });
  }

  const isReservation = table === 'reservations';
  const isNew = event === 'INSERT';
  const approved = isReservation && event === 'UPDATE' &&
    oldRecord.status === 'pending' && record.status === 'confirmed';
  const rejected = isReservation && event === 'UPDATE' &&
    oldRecord.status === 'pending' && record.status === 'cancelled';

  // Only notify on meaningful reservation events; ignore unrelated status edits.
  if (isReservation && !isNew && !approved && !rejected) {
    return res.status(200).json({ ok: true, ignored: true });
  }

  const time = String(record.time_slot || '').slice(0, 5);
  const customerEmail = record.email;
  const rows = isReservation ? [
    ['Guest', record.name], ['Date', formatDate(record.date)], ['Time', time],
    ['Party size', record.party_size], ['Phone', record.phone], ['Email', customerEmail],
    ['Special requests', record.special_requests], ['Status', approved ? 'Approved' : rejected ? 'Declined' : 'Pending approval']
  ] : [
    ['Name', record.name], ['Email', customerEmail], ['Phone', record.phone],
    ['Event date', formatDate(record.event_date)], ['Estimated guests', record.guest_count],
    ['Package', record.package_tier], ['Message', record.message], ['Package summary', record.summary]
  ];

  let ownerSubject;
  let ownerHeading;
  if (isReservation) {
    ownerSubject = approved ? 'Reservation approved · ' + (record.name || 'Guest') :
      rejected ? 'Reservation declined · ' + (record.name || 'Guest') :
      'Reservation request needs approval · ' + (record.name || 'Guest');
    ownerHeading = approved ? 'Reservation approved' : rejected ? 'Reservation declined' : 'New reservation request';
  } else {
    ownerSubject = 'New catering inquiry · ' + (record.name || 'Guest');
    ownerHeading = 'New catering inquiry';
  }
  const ownerHtml = '<div style="font-family:Arial,sans-serif;color:#29221c;line-height:1.55">' +
    '<h2 style="color:#765b3b">Rockland Grub · ' + escapeHtml(ownerHeading) + '</h2>' +
    detailsHtml(rows) +
    '<p style="color:#777;font-size:12px">Automated notification from the Rockland Grub system.</p></div>';

  const tasks = [sendEmail({ apiKey, from, to: ownerEmail, subject: ownerSubject, html: ownerHtml, replyTo: customerEmail })];
  if (customerEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    if (approved) {
      const html = '<p>Great news — your reservation at Rockland Grub has been approved.</p>' +
        detailsHtml([['Date', formatDate(record.date)], ['Time', time], ['Party size', record.party_size]]) +
        '<p>We look forward to welcoming you. If you need to make a change, call (845) 535-3580.</p>';
      tasks.push(sendEmail({ apiKey, from, to: customerEmail, subject: 'Your Rockland Grub reservation is confirmed', html }));
    } else if (rejected) {
      const html = '<p>Thank you for your reservation request. Unfortunately, we cannot accommodate it as requested.</p>' +
        '<p>Please call (845) 535-3580 and our team will be happy to help you find another time.</p>';
      tasks.push(sendEmail({ apiKey, from, to: customerEmail, subject: 'Update on your Rockland Grub reservation', html }));
    } else if (!isReservation) {
      const html = '<p>Thanks for considering Rockland Grub for your event. We have received your inquiry and our team will follow up within 24 hours.</p>' +
        detailsHtml([['Event date', formatDate(record.event_date)], ['Estimated guests', record.guest_count], ['Package', record.package_tier]]) +
        '<p>For urgent questions, call (845) 535-3580.</p>';
      tasks.push(sendEmail({ apiKey, from, to: customerEmail, subject: 'We received your Rockland Grub event inquiry', html }));
    }
  }

  try {
    const results = await Promise.allSettled(tasks);
    const failures = results.filter(r => r.status === 'rejected');
    if (failures.length) {
      console.error('[rockland-notifications] partial delivery failure:', failures.map(f => f.reason?.message));
      return res.status(502).json({ error: 'One or more notification emails could not be delivered.' });
    }
    return res.status(200).json({ ok: true, ownerNotified: true, customerEmailSent: tasks.length > 1 });
  } catch (error) {
    console.error('[rockland-notifications] delivery failed:', error.message);
    return res.status(502).json({ error: 'Notification delivery failed.' });
  }
};
