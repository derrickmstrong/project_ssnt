// Shared coupon check, used by api/coupon.js (the "Apply" button) and api/order.js
// (re-checked when the order is sent, so a code can never be faked in the browser).
//
// Coupons live in ONE private Sanity document, _id "coupons.list" (the dot makes it
// unreadable by the public website). Only this server, holding a token, can read it.
const PROJECT = 'ivv3dymp';
const DATASET = 'production';
const API = `https://${PROJECT}.api.sanity.io/v2025-01-01/data`;

// Today in the shop's time zone, as YYYY-MM-DD, to compare with the coupon dates.
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });

// Returns { coupon: { code, type, value, minSubtotal, description } } or
// { error: 'invalid' | 'expired' } or throws if Sanity cannot be reached.
export const lookupCoupon = async (rawCode, token) => {
  const code = String(rawCode || '').trim().slice(0, 40);
  if (!code) return { error: 'invalid' };
  const q = encodeURIComponent('*[_id=="coupons.list"][0].coupons[lower(code)==lower($code)][0]{code, description, discountType, value, startDate, endDate, minSubtotal, active}');
  const r = await fetch(`${API}/query/${DATASET}?query=${q}&$code=${encodeURIComponent(JSON.stringify(code))}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!r.ok) throw new Error('sanity');
  const c = (await r.json()).result;
  if (!c || !c.code || !(c.value > 0)) return { error: 'invalid' };
  const day = today();
  if (c.active === false || (c.startDate && day < c.startDate) || (c.endDate && day > c.endDate)) return { error: 'expired' };
  return {
    coupon: {
      code: c.code,
      description: c.description || '',
      type: c.discountType === 'amount' ? 'amount' : 'percent',
      value: c.value,
      minSubtotal: c.minSubtotal > 0 ? c.minSubtotal : 0,
    },
  };
};

// The local dev site is always allowed, whatever ALLOWED_ORIGINS says.
export const LOCAL_ORIGIN = 'http://localhost:3000';

export const allowedOrigin = (req, res) => {
  const origins = (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const allowed = origins.length ? origins : ['https://samsweetsandtreats.com', 'https://www.samsweetsandtreats.com', 'http://localhost:3000'];
  allowed.push(LOCAL_ORIGIN);
  const origin = req.headers.origin;
  if (origin && req.headers.host && origin === `https://${req.headers.host}`) allowed.push(origin);
  if (origin && allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  return !origin || allowed.includes(origin);
};
