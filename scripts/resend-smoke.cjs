// Controlled development-only test: no database record. Default recipient is a Resend simulator.
const handler = require('../api/notifications.js');
const vars = process.env;
const slug = (vars.VERCEL_GIT_REPO_SLUG || '').toLowerCase();
const owner = (vars.VERCEL_GIT_REPO_OWNER || '').toLowerCase();
const devHost = vars.VERCEL_PROJECT_PRODUCTION_URL === 'rocklandgrub-development.vercel.app';
const devRepo = slug === 'rocklandgrub-development' && owner === 'synergy1202' && vars.VERCEL_GIT_COMMIT_REF === 'main';
if (!devHost && !devRepo) {
  console.log('[grub-resend-smoke] SKIPPED: development deployment identity not established.');
  process.exit(0);
}
if (!vars.SUPABASE_WEBHOOK_SECRET || !vars.RESEND_API_KEY || !vars.NOTIFICATION_FROM_EMAIL) {
  console.log('[grub-resend-smoke] NOT CONFIGURED: one or more required environment variables missing.');
  process.exit(0);
}
const realRecipientRequested = process.argv.includes('--real-recipient');
const recipient = realRecipientRequested ? (vars.ROCKLAND_SMOKE_RECIPIENT || '').trim() : 'delivered+rockland-smoke@resend.dev';
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
  console.log('[grub-resend-smoke] SKIPPED: explicitly authorized test recipient not configured.');
  process.exit(0);
}
const providerFetch = globalThis.fetch.bind(globalThis);
if (realRecipientRequested) {
  // Only this standalone script labels the synthetic email. The normal website handler is unchanged.
  globalThis.fetch = (url, options) => {
    if (String(url) !== 'https://api.resend.com/emails' || options?.method !== 'POST') {
      throw new Error('Unexpected request in controlled test.');
    }
    const payload = JSON.parse(options.body);
    if (payload.to !== recipient) throw new Error('Unexpected test recipient.');
    payload.subject = '[TEST] ' + payload.subject;
    payload.html = '<p><strong>DEVELOPMENT TEST ONLY:</strong> This message is a test of the reservation email system. No reservation has been made.</p>' + payload.html;
    return providerFetch(url, {...options, body: JSON.stringify(payload)});
  };
}
(async () => {
  const id = 'dev-resend-smoke-' + (vars.VERCEL_GIT_COMMIT_SHA || 'controlled').slice(0, 16);
  let httpStatus = 0, acceptedId;
  const response = {
    setHeader() {},
    status(code) { httpStatus = code; return this; },
    json(body) {
      acceptedId = body.messageIds?.[0];
      console.log('[grub-resend-smoke] HTTP ' + httpStatus + ' ' + JSON.stringify({
        ok: body.ok === true,
        providerStatus: body.providerStatus || null,
        messageIds: body.messageIds || [],
        error: body.error || null
      }));
      return this;
    }
  };
  await handler({
    method: 'POST',
    headers: {'x-rockland-webhook-secret': vars.SUPABASE_WEBHOOK_SECRET},
    body: {
      schema: 'public',
      table: 'reservations',
      type: 'UPDATE',
      old_record: {id, status: 'pending'},
      record: {
        id, status: 'confirmed', name: 'Development smoke test',
        email: recipient,
        date: '2030-01-03', time_slot: '18:00:00', party_size: 2,
        updated_at: '2030-01-03T00:00:00.000Z'
      }
    }
  }, response);
  if (realRecipientRequested && acceptedId) {
    // Read delivery status if this API key has permission; never log message content.
    for (let attempt = 0; attempt < 3; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 3500));
      try {
        const status = await providerFetch('https://api.resend.com/emails/' + encodeURIComponent(acceptedId), {
          headers: {Authorization: 'Bearer ' + vars.RESEND_API_KEY},
          signal: AbortSignal.timeout(8000)
        });
        if (!status.ok) {
          console.log('[grub-resend-smoke] Delivery status lookup returned HTTP ' + status.status);
          break;
        }
        const details = await status.json();
        const event = String(details.last_event || 'unknown');
        console.log('[grub-resend-smoke] Provider last_event: ' + event);
        if (['delivered','bounced','complained','failed','suppressed'].includes(event)) break;
      } catch (error) {
        console.log('[grub-resend-smoke] Delivery status lookup unavailable: ' + error.name);
        break;
      }
    }
  }
})().catch(error => {
  // Keep deployed website usable; smoke-test failures are intentionally logged.
  console.error('[grub-resend-smoke] FAILED:', error.name);
});
