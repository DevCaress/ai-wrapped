// Anonymous image counter. Receives no summary data and stores no IP addresses.
// The count is approximate: headers can be forged outside a browser, so the
// Origin check only blocks cross-site browser requests and the per-IP limit caps abuse.
const crypto = require('crypto');

const EVENTS = new Set(['download', 'share']);
const LIMIT_PER_HOUR = 20;

async function redis(commands) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw Error('Redis is not configured');
  const response = await fetch(`${url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
  });
  if (!response.ok) throw Error(`Redis error ${response.status}`);
  return response.json();
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();

  // Browsers send Origin on POST; it must match the site that served the page.
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (!origin || !host || origin !== `https://${host}`) return res.status(403).end();
  if (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin') return res.status(403).end();

  const event = new URL(req.url, 'https://local').searchParams.get('e');
  if (!EVENTS.has(event)) return res.status(400).end();

  try {
    const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    const hour = Math.floor(Date.now() / 3600000);
    // Keyed HMAC: without the server secret the hash cannot be reversed by enumerating IPs.
    const secret = process.env.RL_SECRET || process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
    const limitKey = 'rl:' + crypto.createHmac('sha256', secret).update(`${ip}|${hour}`).digest('hex').slice(0, 32);
    const [{ result: attempts }] = await redis([['INCR', limitKey]]);
    // Set the expiry only on the first hit so blocked requests cost a single Redis command.
    if (attempts === 1) await redis([['EXPIRE', limitKey, 3600]]);
    if (attempts > LIMIT_PER_HOUR) return res.status(429).end();
    await redis([['INCR', `images:${event}`]]);
    return res.status(204).end();
  } catch {
    return res.status(503).end();
  }
};
