# Server functions (Vercel)

The website is static (GitHub Pages). These functions run on Vercel and are called by the site.

## `order.js` — built-in order form
Saves each order request to Sanity as a private `order.<id>` document (visible only in the Studio under **Orders**).
Emails the owner and the customer through Resend **only when `RESEND_API_KEY` is set**. Without it, orders are still saved.

Vercel environment variables:
| Name | Required | Purpose |
|---|---|---|
| `SANITY_WRITE_TOKEN` | yes | Sanity "Editor" token so orders can be saved |
| `ALLOWED_ORIGINS` | no | Comma-separated site origins. Default: samsweetsandtreats.com, www. `http://localhost:3000` is always allowed |
| `RESEND_API_KEY` | no | Turns email on |
| `ORDER_FROM_EMAIL` | with Resend | e.g. `Sam's Sweets <orders@samsweetsandtreats.com>` (domain verified in Resend) |
| `ORDER_TO_EMAIL` | no | Owner address. Default: the email in Sanity Site Settings |

Site build variable: `VITE_ORDER_ENDPOINT=https://<your-vercel-app>/api/order`.
Until it is set the form still shows, but sending reports an error to the customer. Set it before going live.

Going back to the Jotform: in `src/components/views/Order.jsx`, delete the `<OrderForm />` line and uncomment the Jotform iframe next to it. The Jotform link stays in Sanity (Site Settings > Order form link).

## `coupon.js` — coupon codes on the order form
Checks a typed code against the private Sanity document `coupons.list` (Studio > **Coupons (private)**). The order form's **Apply** button calls it, and `order.js` checks the code again when the order is sent, so a discount cannot be faked in the browser. Uses the same `SANITY_WRITE_TOKEN` and `ALLOWED_ORIGINS`. The site finds it at the same address as the order function with `/coupon` in place of `/order`, so no new build variable is needed. The shared lookup is in `_coupon.js`.

## `instagram.js` — optional Instagram photo feed
See the comments at the top of that file.
