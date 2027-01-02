const {test, beforeEach, afterEach}=require('node:test');
const assert=require('node:assert/strict');
const handler=require('../api/notifications.js');
const originalFetch=global.fetch;
let calls=[];
beforeEach(()=>{calls=[];Object.assign(process.env,{SUPABASE_WEBHOOK_SECRET:'test-secret',RESEND_API_KEY:'fake-test-key',NOTIFICATION_FROM_EMAIL:'Grub <test@example.com>',NOTIFICATION_REPLY_TO:'test@example.com'});global.fetch=async(url,params)=>{calls.push({url,params});return {ok:true,json:async()=>({id:'test-resend-id'})};};});
afterEach(()=>{global.fetch=originalFetch;});
function payload(table='reservations',type='UPDATE',status='confirmed',old='pending'){return {schema:'public',table,type,record:{id:'record-1',email:'delivered@resend.dev',name:'Test Guest',date:'2026-12-30',time_slot:'18:00',party_size:2,status,created_at:'2026-12-28T12:00:00Z'},old_record:{status:old}}}
async function run(body, secret='test-secret',method='POST'){const response={code:200,body:null,setHeader(){},status(code){this.code=code;return this;},json(body){this.body=body;return this;}};await handler({method,headers:{'x-rockland-webhook-secret':secret},body},response);return response;}
test('unauthorized does not send',async()=>{assert.equal((await run(payload(),'wrong')).code,401);assert.equal(calls.length,0)});
test('initial booking does not send customer email',async()=>{assert.equal((await run(payload('reservations','INSERT','pending'))).body.customerEmailSent,false);assert.equal(calls.length,0)});
test('reservation approve uses correct recipient and idempotency',async()=>{const result=await run(payload());assert.equal(result.code,200);assert.equal(result.body.providerStatus,'accepted');assert.deepEqual(result.body.messageIds,['test-resend-id']);const body=JSON.parse(calls[0].params.body);assert.match(body.subject,/confirmed/);assert.equal(body.to,'delivered@resend.dev');assert.ok(calls[0].params.headers['Idempotency-Key']);});
test('reservation decline sends decline email',async()=>{assert.equal((await run(payload('reservations','UPDATE','cancelled'))).code,200);assert.match(JSON.parse(calls[0].params.body).html,/cannot accommodate/);});
test('private event approval and decline each send',async()=>{assert.equal((await run(payload('catering_inquiries','UPDATE','confirmed'))).code,200);assert.equal((await run(payload('catering_inquiries','UPDATE','declined'))).code,200);assert.match(JSON.parse(calls[0].params.body).subject,/event inquiry has been approved/);assert.match(JSON.parse(calls[1].params.body).subject,/update/);});
test('unrelated changes are ignored',async()=>{assert.equal((await run(payload('reservations','UPDATE','seated','confirmed'))).body.ignored,true);assert.equal(calls.length,0)});
test('email is not sent without a valid recipient',async()=>{let p=payload();p.record.email='';assert.equal((await run(p)).body.reason,'missing_valid_customer_email');assert.equal(calls.length,0)});
test('unconfigured or provider failure does not report success',async()=>{delete process.env.RESEND_API_KEY;assert.equal((await run(payload())).code,503);process.env.RESEND_API_KEY='fake-test-key';global.fetch=async()=>({ok:false,status:403,json:async()=>({name:'validation_error'})});assert.equal((await run(payload())).code,502)});
test('branded approval email uses a 12-hour clock and no inbox warning',async()=>{
  await run(payload());const body=JSON.parse(calls[0].params.body);
  assert.match(body.html,/6:00 PM/);assert.match(body.html,/Chef Waree/);assert.match(body.html,/WEST NYACK/);
  assert.doesNotMatch(body.html,/18:00|spam or junk/i);
});
test('midnight and noon are formatted correctly',async()=>{
  const p=payload();p.record.time_slot='00:30:00';await run(p);assert.match(JSON.parse(calls[0].params.body).html,/12:30 AM/);
  p.record.time_slot='12:00:00';await run(p);assert.match(JSON.parse(calls[1].params.body).html,/12:00 PM/);
});
