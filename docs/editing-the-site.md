# Updating Sam's Sweets & Treats

Go to **https://samssweetsandtreats.sanity.studio** and log in with the account you were invited with.

Everything on the website is edited there. Changes appear on the site within a few seconds of clicking **Publish**. Open pages update on their own, with no refresh needed. There is nothing else to do. The Studio's first item, **How this works**, has the same instructions.

## What to click

| I want to... | Open | Then |
|---|---|---|
| Change a price | **Full Menu & Price List** | Click the item, edit, **Publish** |
| Add a flavor to a menu item | **Full Menu & Price List** | Open the item, under Classic or Specialty Flavors click **Add item** and pick from the list (or **Create new** if it isn't there), then **Publish** |
| Add a new menu item | **Full Menu & Price List** | **Add item** at the bottom, pick a category (Sweets, Treats, Specialty) |
| Remove or reorder items | **Full Menu & Price List** | Drag using the handle on the left, or use the **...** menu to delete |
| Add or remove gallery photos | **Gallery** | **Add item** to upload; drag to reorder |
| Edit the Meet Sam story or photo | **Meet Sam** | Edit and **Publish** |
| Change the banner slides, home page sections, or testimonials | **Home Page** | Edit and **Publish** |
| Post a holiday or monthly special | **Monthly Specials** | **+**, add a start and end date. It shows on the site only between those dates. |
| Change phone, email, social links, or the order form link | **Contact & Site Settings** | Edit and **Publish** |
| Change the text customers see after ordering | **Thank You Page** | Edit and **Publish** |

## Tips
- **Nothing goes live until you click Publish** (bottom right).
- Prices are plain text, so type them exactly as you want them shown, like `$20/dozen` or `Ask for a quote`.
- A menu item's **Order Button** controls whether the Price List says Order Now, Request Quote, or Schedule Now.
- Photos: upload the original. The site shrinks them automatically for fast loading.
- Made a mistake? Open the document, click the clock icon (**History**), and restore an earlier version.

---

## For the developer

- **Studio source:** `studio/` (Sanity v6). Run it locally with `cd studio && npm run dev`. Deploy changes with `npx sanity deploy` and `npx sanity schema deploy`.
- **Site:** reads content from Sanity in the browser (`src/data/sanity.js`, plain `fetch`, public CDN, no secrets). If Sanity is unreachable it falls back to the content bundled in `src/data/` (`fallback.js`, plus the original `products.js`, `cta.js`, and `images.js`). Keep those files reasonably current as a safety net.
- **Last-seen content** is cached in `localStorage` so repeat visitors see content instantly. It refreshes on every visit. Open pages also update live: the site listens for Sanity publish events, refetches from the live API (not the CDN) when one arrives, and falls back to refetching on tab focus and every 60 seconds.
- **Site deploy** is unchanged: `npm run deploy` (builds with Vite and publishes `build/` to `gh-pages`). It is only needed for code changes, never for content. Local development: `npm run dev` (port 3000, which is on the CORS list below). Tests: `npm test`.
- **CORS:** allowed origins are `samsweetsandtreats.com`, `www.samsweetsandtreats.com`, and `localhost:3000`. Add any new site domain with `npx sanity cors add <origin>`.
- **Re-seeding:** `studio/scripts/build-seed.mjs` rebuilds the original content as NDJSON for `sanity dataset import`.
