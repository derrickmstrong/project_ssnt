# Updating Sam's Sweets & Treats

Go to **https://samssweetsandtreats.sanity.studio** and log in with the account you were invited with.

Everything on the website is edited there. Changes appear on the site within a few seconds of clicking **Publish**. Open pages update on their own, with no refresh needed. There is nothing else to do. The Studio's first item, **Start here: how to use this**, has the same instructions, with buttons that jump straight to each job.

## What to click

| I want to... | Open | Then |
|---|---|---|
| Show or hide a message across the top of the site | **Announcement banner** | Type the message, pick a color, switch **Show the banner** on, **Publish** |
| Change a price | **Prices** | Type the new price (use the search box to find an item), **Publish** |
| Post a holiday or monthly special | **Monthly specials** | **+**, add a start and end date. It shows on the site only between those dates. |
| See an order request | **Orders (private)** | Open **New orders**; change the status as you go |
| Add, pause or remove a coupon code | **Coupons (private)** | **Add item**; saves right away, no Publish needed |
| Change delivery fees, rush fees, or pickup and delivery times | **Website pages > Order page** | Form tab; weekday and weekend hours are separate |
| Add, rename, hide or remove a flavor | **Flavors** | **+** to add, or open one to rename. Switch on **Hide this flavor** and **Publish** to take it off the site (menu and order form) without deleting it. To use it, open the item in **Website pages > Menu** and add it under Classic or Specialty flavors |
| Add a menu item or reorder the menu | **Website pages > Menu** | **Add item**, pick a category; drag to reorder |
| Hide or show a menu item | **Website pages > Menu** | Open the item, switch on **Hide this item**, **Publish**. It leaves the Menu, Home page and order form until you switch it off |
| Make design ideas required, optional or not asked for an item | **Website pages > Menu** | Open the item, **Order form choices > Design ideas box**, **Publish** |
| Add or remove gallery photos | **Website pages > Gallery** | **Add item** to upload; drag to reorder |
| Edit the Meet Sam story or photo | **Website pages > Meet Sam** | Edit and **Publish** |
| Change banner slides, home sections, or testimonials | **Website pages > Home page** | Edit and **Publish** |
| Change phone, email, social links, or the footer | **Settings & extras > Business info & site-wide wording** | Edit and **Publish** |
| Change the text customers see after ordering | **Website pages > Thank-you page** | Edit and **Publish** |

## Tips
- **Nothing goes live until you click Publish** (bottom right).
- Prices are plain text, so type them exactly as you want them shown, like `$20/dozen` or `Ask for a quote`.
- A menu item's **Order button** (on Prices) controls whether the Menu page says Order Now, Request Quote, or Schedule Now.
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
