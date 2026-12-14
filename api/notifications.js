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
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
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
    headers: {
      Authorization: 'Bearer ' + apiKey,
      'Content-Type': 'application/json'
    },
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

  const expectedSecret = process.env.SUPABASE_WEBHOOK_SECRET;
  const suppliedSecret = req.headers['x-rockland-webhook-secret'];
  if (!safeEqual(suppliedSecret, expectedSecret)) {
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
  const table = payload.table;
  if (payload.type !== 'INSERT' || !record.id || !['reservations', 'catering_inquiries'].includes(table)) {
    return res.status(400).json({ error: 'Unsupported database event.' });
  }

  let subject;
  let rows;
  let customerEmail;
  let customerSubject;
  let customerHtml;

  if (table === 'reservations') {
    const time = String(record.time_slot || '').slice(0, 5);
    subject = 'New reservation · ' + (record.name || 'Guest');
    rows = [
      ['Guest', record.name],
      ['Date', formatDate(record.date)],
      ['Time', time],
      ['Party size', record.party_size],
      ['Phone', record.phone],
      ['Email', record.email],
      ['Special requests', record.special_requests]
    ];
    customerEmail = record.email;
    customerSubject = 'Your Rockland Grub reservation request';
    customerHtml = '<p>Thanks for choosing Rockland Grub. We have received your reservation request.</p>' +
      detailsHtml([['Date', formatDate(record.date)], ['Time', time], ['Party size', record.party_size]]) +
      '<p>If you need to change your request, call (845) 535-3580.</p>';
  } else {
    subject = 'New catering inquiry · ' + (record.name || 'Guest');
    rows = [
      ['Name', record.name],
      ['Email', record.email],
      ['Phone', record.phone],
      ['Event date', formatDate(record.event_date)],
      ['Estimated guests', record.guest_count],
      ['Package', record.package_tier],
      ['Message', record.message],
      ['Package summary', record.summary]
    ];
    customerEmail = record.email;
    customerSubject = 'We received your Rockland Grub event inquiry';
    customerHtml = '<p>Thanks for considering Rockland Grub for your event. We have received your inquiry and our team will follow up within 24 hours.</p>' +
      detailsHtml([['Event date', formatDate(record.event_date)], ['Estimated guests', record.guest_count], ['Package', record.package_tier]]) +
      '<p>For urgent questions, call (845) 535-3580.</p>';
  }

  const ownerHtml = '<div style="font-family:Arial,sans-serif;color:#29221c;line-height:1.55">' +
    '<h2 style="color:#765b3b">Rockland Grub · ' + escapeHtml(table === 'reservations' ? 'New reservation' : 'New catering inquiry') + '</h2>' +
    detailsHtml(rows) +
    '<p style="color:#777;font-size:12px">This notification was generated from the development/production database webhook configured for this deployment.</p>' +
    '</div>';

  try {
    const tasks = [sendEmail({ apiKey, from, to: ownerEmail, subject, html: ownerHtml, replyTo: customerEmail })];
    if (customerEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      tasks.push(sendEmail({ apiKey, from, to: customerEmail, subject: customerSubject, html: customerHtml }));
    }
    await Promise.all(tasks);
    return res.status(200).json({ ok: true, ownerNotified: true, customerConfirmation: Boolean(customerEmail) });
  } catch (error) {
    console.error('[rockland-notifications] delivery failed:', error.message);
    return res.status(502).json({ error: 'Notification delivery failed. Check the email provider configuration.' });
  }
};
