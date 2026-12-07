// Vercel serverless function: checks a coupon code against Sanity for the order form.
// POST { code } -> { ok: true, coupon: { code, type, value, minSubtotal, description } }
//               or { ok: false, error: 'invalid' | 'expired' }
// Coupons are a private Sanity document (see api/_coupon.js). Needs SANITY_WRITE_TOKEN.
import { allowedOrigin, lookupCoupon } from './_coupon.js';

export default async function handler(req, res) {
  const ok = allowedOrigin(req, res);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method' });
  if (!ok) return res.status(403).json({ ok: false, error: 'origin' });

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = null; }
  }
  const token = process.env.SANITY_WRITE_TOKEN;
  if (!token) return res.status(500).json({ ok: false, error: 'not-configured' });
  try {
    const found = await lookupCoupon(body && body.code, token);
    if (found.error) return res.status(200).json({ ok: false, error: found.error });
    return res.status(200).json({ ok: true, coupon: found.coupon });
  } catch (e) {
    return res.status(502).json({ ok: false, error: 'lookup' });
  }
}
