# Server functions (Vercel)

The website is static (GitHub Pages). These two functions run on Vercel and are called by the site.

## `order.js` — built-in order form
Saves each order request to Sanity as a private `order.<id>` document (visible only in the Studio under **Orders**).
Emails the owner and the customer through Resend **only when `RESEND_API_KEY` is set**. Without it, orders are still saved.

Vercel environment variables:
| Name | Required | Purpose |
|---|---|---|
| `SANITY_WRITE_TOKEN` | yes | Sanity "Editor" token so orders can be saved |
| `ALLOWED_ORIGINS` | no | Comma-separated site origins. Default: samsweetsandtreats.com, www, localhost:3000 |
| `RESEND_API_KEY` | no | Turns email on |
| `ORDER_FROM_EMAIL` | with Resend | e.g. `Sam's Sweets <orders@samsweetsandtreats.com>` (domain verified in Resend) |
| `ORDER_TO_EMAIL` | no | Owner address. Default: the email in Sanity Site Settings |

Site build variable: `VITE_ORDER_ENDPOINT=https://<your-vercel-app>/api/order`.
Until it is set the form still shows, but sending reports an error to the customer. Set it before going live.

Going back to the Jotform: in `src/components/views/Order.jsx`, delete the `<OrderForm />` line and uncomment the Jotform iframe next to it. The Jotform link stays in Sanity (Site Settings > Order form link).

## `instagram.js` — optional Instagram photo feed
See the comments at the top of that file.
