// Controlled development-only test: no database record and no real recipient.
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
(async () => {
  const id = 'dev-resend-smoke-' + (vars.VERCEL_GIT_COMMIT_SHA || 'controlled').slice(0, 16);
  let httpStatus = 0;
  const response = {
    setHeader() {},
    status(code) { httpStatus = code; return this; },
    json(body) {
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
        email: 'delivered+rockland-smoke@resend.dev',
        date: '2030-01-03', time_slot: '18:00:00', party_size: 2,
        updated_at: new Date().toISOString()
      }
    }
  }, response);
})().catch(error => {
  // Keep deployed website usable; smoke-test failures are intentionally logged.
  console.error('[grub-resend-smoke] FAILED:', error.name);
});
