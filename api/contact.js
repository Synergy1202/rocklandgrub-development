const rate = new Map();
function clean(value, max) { return String(value || '').trim().slice(0, max); }
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow','POST'); return res.status(405).json({error:'Method not allowed'}); }
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  const now = Date.now(), recent = (rate.get(ip) || []).filter(t => now - t < 15 * 60 * 1000);
  if (recent.length >= 5) return res.status(429).json({error:'Please wait a little before sending another message.'});
  const body = req.body || {};
  if (clean(body.website, 200)) return res.status(200).json({ok:true});
  const name=clean(body.name,120), email=clean(body.email,254), phone=clean(body.phone,40), subject=clean(body.subject,120), message=clean(body.message,5000);
  if (name.length<2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || subject.length<2 || message.length<10)
    return res.status(400).json({error:'Please check the required fields and try again.'});
  const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return res.status(503).json({error:'The contact form is temporarily unavailable. Please call the restaurant.'});
  try {
    const response=await fetch(url.replace(/\/$/, '')+'/rest/v1/contact_inquiries', {
      method:'POST', signal:AbortSignal.timeout(15000), headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=minimal'},
      body:JSON.stringify({name,email,phone:phone||null,subject,message,status:'pending'})
    });
    if (!response.ok) { console.error('[contact] database insert failed',response.status); return res.status(502).json({error:'We could not send your message. Please try again or call us.'}); }
    recent.push(now); rate.set(ip,recent);
    return res.status(201).json({ok:true});
  } catch (error) {
    console.error('[contact] submission failed',error.message);
    return res.status(502).json({error:'We could not send your message. Please try again or call us.'});
  }
};