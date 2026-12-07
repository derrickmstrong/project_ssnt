// Vercel serverless function: returns the latest Instagram photos for the Home page.
//
// The owner turns this on in Sanity (Instagram Connection, a private document whose
// _id is "ig.connection": the dot makes it unreadable by the public). This function
// reads that document with a server-side Sanity token, calls Instagram, and returns
// just image + link. The Instagram token never reaches the browser.
//
// Environment variables (Vercel project settings):
//   SANITY_READ_TOKEN   Sanity "Viewer" token (required)
//   SANITY_WRITE_TOKEN  Sanity "Editor" token (optional: lets the function renew the
//                       Instagram token before it expires, every ~30 days)
// Then set VITE_IG_FEED_URL=https://<your-vercel-app>/api/instagram when building the site.
const PROJECT = 'ivv3dymp';
const DATASET = 'production';
const API = `https://${PROJECT}.api.sanity.io/v2025-01-01/data`;
const DOC_ID = 'ig.connection';
const RENEW_AFTER_DAYS = 30;

const sanity = (path, token, init = {}) =>
  fetch(`${API}${path}`, { ...init, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(init.headers || {}) } });

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=86400');
  const empty = (status = 200) => res.status(status).json({ posts: [] });

  const readToken = process.env.SANITY_READ_TOKEN;
  if (!readToken) return empty();

  try {
    const q = encodeURIComponent(`*[_id == "${DOC_ID}"][0]{enabled, accessToken, photoCount, tokenUpdatedAt}`);
    const doc = (await (await sanity(`/query/${DATASET}?query=${q}&perspective=raw`, readToken)).json()).result;
    if (!doc || !doc.enabled || !doc.accessToken) return empty();

    let token = doc.accessToken.trim();

    // Renew the long-lived token once it is about a month old.
    const writeToken = process.env.SANITY_WRITE_TOKEN;
    const ageDays = doc.tokenUpdatedAt ? (Date.now() - Date.parse(doc.tokenUpdatedAt)) / 864e5 : Infinity;
    if (writeToken && ageDays > RENEW_AFTER_DAYS) {
      const r = await fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`);
      if (r.ok) {
        const fresh = (await r.json()).access_token;
        if (fresh) {
          token = fresh;
          await sanity(`/mutate/${DATASET}`, writeToken, {
            method: 'POST',
            body: JSON.stringify({ mutations: [{ patch: { id: DOC_ID, set: { accessToken: fresh, tokenUpdatedAt: new Date().toISOString() } } }] }),
          });
        }
      }
    }

    const limit = Math.min(Math.max(Number(doc.photoCount) || 6, 1), 12);
    const url = `https://graph.instagram.com/me/media?fields=id,media_type,media_url,thumbnail_url,permalink&limit=${limit * 2}&access_token=${encodeURIComponent(token)}`;
    const r = await fetch(url);
    if (!r.ok) return empty();
    const data = (await r.json()).data || [];
    const posts = data
      .map((m) => ({ id: m.id, imageUrl: m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url, permalink: m.permalink }))
      .filter((p) => p.imageUrl)
      .slice(0, limit);
    return res.status(200).json({ posts });
  } catch {
    return empty();
  }
}
