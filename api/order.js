// Vercel serverless function: receives an order request from the website.
//
// 1. Validates it.
// 2. Saves it to Sanity as a PRIVATE document. The _id starts with "order." (the dot
//    method), so the public website cannot read it even though the dataset is public.
//    The owner sees it in the Studio under "Orders".
// 3. Emails the owner and the customer through Resend, but ONLY when RESEND_API_KEY is
//    set. Until then the order is still saved and the email step is skipped.
//
// Environment variables (Vercel project settings):
//   SANITY_WRITE_TOKEN  Sanity "Editor" token (required, so orders can be saved)
//   ALLOWED_ORIGINS     Optional, comma-separated. Default: the live site. localhost:3000 is always allowed.
//   RESEND_API_KEY      Optional. Turns email on.
//   ORDER_FROM_EMAIL    Sender for emails, e.g. "Sam's Sweets <orders@samsweetsandtreats.com>"
//   (Coupons are read from the private Sanity document coupons.list; see api/_coupon.js.)
//   ORDER_TO_EMAIL      Optional. Owner's address. Default: the email in Sanity Site Settings.
import { LOCAL_ORIGIN, lookupCoupon } from './_coupon.js';

const PROJECT = 'ivv3dymp';
const DATASET = 'production';
const API = `https://${PROJECT}.api.sanity.io/v2025-01-01/data`;

const DEFAULT_ORIGINS = [
  'https://samsweetsandtreats.com',
  'https://www.samsweetsandtreats.com',
  'http://localhost:3000',
];

const clean = (v, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const randomId = () => {
  const bytes = new Uint8Array(12);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
};

// Returns { order } or { errors: ['field', ...] }.
export const validate = (body) => {
  const b = body && typeof body === 'object' ? body : {};
  const items = (Array.isArray(b.items) ? b.items : [])
    .slice(0, 25)
    .map((l) => ({
      item: clean(l && l.item, 120),
      quantity: clean(l && l.quantity, 80),
      size: clean(l && l.size, 80),
      flavor: clean(l && l.flavor, 600), // several flavors for tastings
      extras: (Array.isArray(l && l.extras) ? l.extras : [])
        .slice(0, 8)
        .map((e) => ({ label: clean(e && e.label, 60), value: clean(e && e.value, 80) }))
        .filter((e) => e.label && e.value),
      design: clean(l && l.design, 800),
    }))
    .filter((l) => l.item);
  const order = {
    firstName: clean(b.firstName, 80),
    lastName: clean(b.lastName, 80),
    phone: clean(b.phone, 40),
    email: clean(b.email, 160),
    date: clean(b.date, 20),
    time: clean(b.time, 40),
    fulfillment: b.fulfillment === 'delivery' ? 'delivery' : 'pickup',
    deliveryArea: clean(b.deliveryArea, 120),
    tableSetup: b.tableSetup === true,
    street: clean(b.street, 160),
    street2: clean(b.street2, 160),
    city: clean(b.city, 80),
    state: clean(b.state, 40),
    zip: clean(b.zip, 12),
    items,
    estimateLines: (Array.isArray(b.estimateLines) ? b.estimateLines : []).slice(0, 40).map((x) => clean(x, 200)).filter(Boolean),
    estimateTotal: clean(b.estimateTotal, 60),
    coupon: clean(b.coupon, 40),
    allergies: clean(b.allergies, 1000),
    notes: clean(b.notes, 2000),
  };
  const errors = [];
  if (!order.firstName) errors.push('firstName');
  if (!order.lastName) errors.push('lastName');
  if (order.phone.replace(/\D/g, '').length < 7) errors.push('phone');
  if (!isEmail(order.email)) errors.push('email');
  if (!order.date) errors.push('date');
  if (!order.time) errors.push('time');
  if (!items.length) errors.push('items');
  if (order.fulfillment === 'delivery' && !order.deliveryArea) errors.push('deliveryArea');
  if (order.fulfillment === 'delivery' && (!order.street || !order.city || !order.state || !order.zip)) {
    ['street', 'city', 'state', 'zip'].forEach((f) => !order[f] && errors.push(f));
  }
  return errors.length ? { errors } : { order };
};

const lines = (o) => [
  `Name: ${o.firstName} ${o.lastName}`,
  `Phone: ${o.phone}`,
  `Email: ${o.email}`,
  `Date needed: ${o.date}${o.time ? ` at ${o.time}` : ''}`,
  o.fulfillment === 'delivery'
    ? `Delivery to: ${[o.street, o.street2, o.city, o.state, o.zip].filter(Boolean).join(', ')}${o.deliveryArea ? ` (${o.deliveryArea})` : ''}`
    : 'Pickup',
  ...(o.tableSetup ? ['Table setup: requested'] : []),
  '',
  'Items:',
  ...o.items.flatMap((l) => [
    `- ${[l.item, l.quantity && `qty ${l.quantity}`, l.size, l.flavor].filter(Boolean).join(', ')}`,
    ...l.extras.map((e) => `  ${e.label}: ${e.value}`),
    ...(l.design ? [`  Design ideas: ${l.design}`] : []),
  ]),
  '',
  ...(o.couponCode ? [`Coupon code used: ${o.couponCode}`, ''] : []),
  ...(o.estimateLines.length ? ['Estimate (from the website summary):', ...o.estimateLines.map((x) => `  ${x}`), `  ${o.estimateTotal}`, ''] : []),
  `Allergies: ${o.allergies || 'None listed'}`,
  `Special instructions: ${o.notes || 'None'}`,
];

const toHtml = (text) => `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;white-space:pre-wrap">${escapeHtml(text)}</div>`;

const send = (apiKey, payload) =>
  fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

// Email is optional: skipped without a key, and a failed email never loses the order.
const notify = async (order, id) => {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.ORDER_FROM_EMAIL;
  if (!apiKey || !from) return { sent: false };
  let owner = process.env.ORDER_TO_EMAIL;
  if (!owner) {
    try {
      const q = encodeURIComponent('*[_id=="siteSettings"][0].email');
      owner = (await (await fetch(`${API}/query/${DATASET}?query=${q}`)).json()).result;
    } catch (e) {
      owner = null;
    }
  }
  const body = lines(order).join('\n');
  const jobs = [];
  if (owner) {
    jobs.push(send(apiKey, { from, to: [owner], reply_to: order.email, subject: `New order request from ${order.firstName} ${order.lastName}`, html: toHtml(`${body}\n\nOrder ID: ${id}`), text: body }));
  }
  const thanks = `Hi ${order.firstName},\n\nThank you for your order request. We will review it and send you a quote within 48 hours.\n\nHere is what you sent us:\n\n${body}`;
  jobs.push(send(apiKey, { from, to: [order.email], ...(owner ? { reply_to: owner } : {}), subject: 'We received your order request', html: toHtml(thanks), text: thanks }));
  const results = await Promise.allSettled(jobs);
  return { sent: results.every((r) => r.status === 'fulfilled' && r.value.ok) };
};

export default async function handler(req, res) {
  const origins = (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  // The local dev site (localhost:3000) is always allowed, whatever ALLOWED_ORIGINS says.
  const allowed = [...(origins.length ? origins : DEFAULT_ORIGINS), LOCAL_ORIGIN];
  const origin = req.headers.origin;
  // The site served from this same Vercel address is always allowed (previews included).
  if (origin && req.headers.host && origin === `https://${req.headers.host}`) allowed.push(origin);
  if (origin && allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method' });
  if (origin && !allowed.includes(origin)) return res.status(403).json({ ok: false, error: 'origin' });

  const body = typeof req.body === 'string' ? safeJson(req.body) : req.body;

  // Bots fill the hidden "website" field; people never see it. Pretend success.
  if (body && body.website) return res.status(200).json({ ok: true });

  const result = validate(body);
  if (result.errors) return res.status(400).json({ ok: false, error: 'invalid', fields: result.errors });

  const token = process.env.SANITY_WRITE_TOKEN;
  if (!token) return res.status(500).json({ ok: false, error: 'not-configured' });

  // A coupon code is checked again here against Sanity; the discount in the browser is
  // only a preview. The saved order keeps the official code so the owner can see it.
  const { coupon: couponCode, ...saved } = result.order;
  if (couponCode) {
    try {
      const found = await lookupCoupon(couponCode, token);
      if (found.error) return res.status(400).json({ ok: false, error: 'invalid', fields: ['coupon'], reason: found.error });
      saved.couponCode = found.coupon.code;
    } catch (e) {
      return res.status(502).json({ ok: false, error: 'coupon' });
    }
  }

  const id = `order.${randomId()}`;
  try {
    const r = await fetch(`${API}/mutate/${DATASET}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mutations: [
          {
            create: {
              _id: id,
              _type: 'order',
              status: 'new',
              submittedAt: new Date().toISOString(),
              ...saved,
              items: saved.items.map((l, i) => ({
                _key: `l${i}`,
                _type: 'orderLine',
                ...l,
                extras: l.extras.map((e, k) => ({ _key: `e${i}_${k}`, _type: 'orderExtra', ...e })),
              })),
            },
          },
        ],
      }),
    });
    if (!r.ok) return res.status(502).json({ ok: false, error: 'save' });
  } catch (e) {
    return res.status(502).json({ ok: false, error: 'save' });
  }

  const mail = await notify(saved, id).catch(() => ({ sent: false }));
  return res.status(200).json({ ok: true, id, emailed: mail.sent });
}

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch (e) {
    return null;
  }
}
