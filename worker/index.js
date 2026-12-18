const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers }
});
function corsHeaders(request, env) {
  const origin = request.headers.get('Origin');
  if (!origin || origin !== (env.ALLOWED_ORIGIN || '')) return { Vary: 'Origin' };
  return { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
}
const hex = (buffer) => [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');
async function verifyTelegramInitData(initData, botToken) {
  if (!initData || !botToken) return null;
  const params = new URLSearchParams(initData);
  const receivedHash = params.get('hash');
  if (!receivedHash) return null;
  params.delete('hash');
  const authDate = Number(params.get('auth_date') || 0), now = Math.floor(Date.now() / 1000);
  if (!authDate || authDate > now + 60 || now - authDate > 86400) return null;
  const dataCheck = [...params.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join('\\n');
  const enc = new TextEncoder();
  const secretKey = await crypto.subtle.importKey('raw', enc.encode('WebAppData'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const secret = await crypto.subtle.sign('HMAC', secretKey, enc.encode(botToken));
  const dataKey = await crypto.subtle.importKey('raw', secret, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const calculated = hex(await crypto.subtle.sign('HMAC', dataKey, enc.encode(dataCheck)));
  if (calculated.length !== receivedHash.length) return null;
  let mismatch = 0;
  for (let i = 0; i < calculated.length; i++) mismatch |= calculated.charCodeAt(i) ^ receivedHash.charCodeAt(i);
  if (mismatch) return null;
  try { const user = JSON.parse(params.get('user') || '{}'); return user.id ? String(user.id) : null; } catch (_) { return null; }
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url), cors = corsHeaders(request, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (url.pathname === '/health') return json({ ok: true, service: 'untraced-village-cricket-rewards' });
    if (url.pathname === '/monetag/postback' && request.method === 'GET') {
      if (!env.POSTBACK_SECRET || url.searchParams.get('secret') !== env.POSTBACK_SECRET) return new Response('Forbidden', { status: 403 });
      const ymid = url.searchParams.get('ymid') || '', reward = url.searchParams.get('reward_event_type') || '';
      const match = /^tg(\\d+):[A-Za-z0-9_-]{8,100}$/.exec(ymid);
      if (!match || reward !== 'valued') return new Response('Ignored', { status: 200 });
      const uid = match[1], now = Math.floor(Date.now() / 1000);
      try {
        await env.DB.batch([
          env.DB.prepare('INSERT OR IGNORE INTO ad_rewards (ymid, telegram_user_id, created_at) VALUES (?, ?, ?)').bind(ymid, uid, now),
          env.DB.prepare('INSERT INTO wallets (telegram_user_id, coins) SELECT ?, 50 WHERE changes() = 1 ON CONFLICT(telegram_user_id) DO UPDATE SET coins = coins + 50').bind(uid)
        ]);
        return new Response('OK', { status: 200 });
      } catch (_) { return new Response('Temporary error', { status: 500 }); }
    }
    if (url.pathname === '/balance' && request.method === 'GET') {
      const auth = request.headers.get('Authorization') || '';
      if (!auth.startsWith('tma ')) return json({ error: 'Unauthorized' }, 401, cors);
      const uid = await verifyTelegramInitData(auth.slice(4), env.TELEGRAM_BOT_TOKEN);
      if (!uid) return json({ error: 'Invalid Telegram session' }, 401, cors);
      try {
        const row = await env.DB.prepare('SELECT coins FROM wallets WHERE telegram_user_id = ?').bind(uid).first();
        return json({ coins: Number(row?.coins || 0) }, 200, cors);
      } catch (_) { return json({ error: 'Reward balance unavailable' }, 503, cors); }
    }
    return json({ error: 'Not found' }, 404, cors);
  }
};
