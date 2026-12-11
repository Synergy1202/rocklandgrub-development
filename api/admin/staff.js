// Vercel serverless endpoint for owner-managed staff invitations.
const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ANON_KEY = process.env.SUPABASE_ANON_KEY;

async function supabase(path, options = {}) {
  const response = await fetch(`${SUPABASE_URL}${path}`, {
    ...options,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.msg || body.message || body.error_description || 'Supabase request failed');
  return body;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!SUPABASE_URL || !SERVICE_KEY || !ANON_KEY) {
    return res.status(503).json({ error: 'Staff management is not configured yet. Complete owner handover setup first.' });
  }

  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ error: 'Please sign in again.' });

  try {
    const userResponse = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${token}` }
    });
    const user = await userResponse.json().catch(() => ({}));
    if (!userResponse.ok || !user.id) return res.status(401).json({ error: 'Your session has expired. Please sign in again.' });

    const owners = await supabase(`/rest/v1/restaurant_staff?select=user_id&user_id=eq.${encodeURIComponent(user.id)}&active=eq.true&role=eq.owner`);
    if (!owners.length) return res.status(403).json({ error: 'Only the restaurant owner can manage staff accounts.' });

    if (req.method === 'GET') {
      const staff = await supabase('/rest/v1/restaurant_staff?select=user_id,role,active,created_at&order=created_at.asc');
      const ids = staff.map(row => row.user_id);
      const authUsers = await supabase('/auth/v1/admin/users?page=1&per_page=1000');
      const byId = new Map((authUsers.users || []).map(row => [row.id, row]));
      return res.status(200).json({ staff: staff.map(row => ({
        ...row,
        email: byId.get(row.user_id)?.email || 'Email unavailable',
        last_sign_in_at: byId.get(row.user_id)?.last_sign_in_at || null
      })) });
    }

    const { action, email, role, user_id } = req.body || {};
    if (action === 'invite') {
      const cleanEmail = String(email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return res.status(400).json({ error: 'Enter a valid staff email address.' });
      if (role !== 'staff') return res.status(400).json({ error: 'New invitations can only create staff accounts.' });
      const invited = await supabase('/auth/v1/invite', {
        method: 'POST',
        body: JSON.stringify({ email: cleanEmail, data: { role: 'staff' } })
      });
      if (!invited.id) throw new Error('Supabase did not return the invited user.');
      await supabase('/rest/v1/restaurant_staff?on_conflict=user_id', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({ user_id: invited.id, role: 'staff', active: true })
      });
      return res.status(200).json({ message: 'Invitation sent.', email: cleanEmail });
    }

    if (action === 'deactivate' || action === 'reactivate') {
      if (!user_id) return res.status(400).json({ error: 'Choose a staff account.' });
      const target = await supabase(`/rest/v1/restaurant_staff?select=user_id,role&user_id=eq.${encodeURIComponent(user_id)}`);
      if (!target.length || target[0].role !== 'staff') return res.status(400).json({ error: 'That staff account cannot be changed.' });
      await supabase(`/rest/v1/restaurant_staff?user_id=eq.${encodeURIComponent(user_id)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ active: action === 'reactivate' })
      });
      return res.status(200).json({ message: action === 'deactivate' ? 'Staff access deactivated.' : 'Staff access restored.' });
    }

    return res.status(400).json({ error: 'Unknown staff action.' });
  } catch (error) {
    console.error('[staff-management]', error);
    return res.status(500).json({ error: error.message || 'Staff management request failed.' });
  }
};
