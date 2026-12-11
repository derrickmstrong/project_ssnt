import type {CSSProperties, ReactNode} from 'react'
import {useRouter} from 'sanity/router'

// Plain elements on purpose: no extra dependency, and it follows the Studio's
// light/dark theme through its CSS variables.
const card = (bg: string): CSSProperties => ({
  padding: '16px 20px',
  borderRadius: 6,
  border: '1px solid var(--card-border-color, rgba(128,128,128,.3))',
  background: bg,
})
const text: CSSProperties = {margin: 0, fontSize: 16, lineHeight: 1.5}

const stack = (gap: number): CSSProperties => ({display: 'grid', gap})

const Section = ({title, children}: {title: string; children: ReactNode}) => (
  <section style={stack(12)}>
    <h2 style={{margin: 0, fontSize: 20}}>{title}</h2>
    {children}
  </section>
)

// Big buttons for the jobs done most often. `go` is the item's id in structure.ts.
const quick: [string, string, string][] = [
  ['Announcement banner', 'Show a message across the top of the site', 'announcementBanner'],
  ['Prices', 'Change what each item costs', 'priceList'],
  ['Monthly specials', 'Add a holiday or monthly special', 'specials'],
  ['Flavors', 'Add, rename, hide or remove a flavor', 'flavors'],
  ['Orders', 'See the order requests that came in', 'orders'],
  ['Coupons', 'Add or turn off a coupon code', 'couponList'],
  ['Order page', 'Delivery fees, rush fees, pickup hours', 'pages;orderPage'],
]

// [what you want to do, where to click, what to do there]
const rows: [string, string, string][] = [
  [
    'Show or hide a message across the top of the site',
    'Announcement banner',
    'Type the message, pick a color, switch "Show the banner" on, then Publish. Switch it off and Publish to remove it.',
  ],
  [
    'Change a price',
    'Prices',
    'Every menu item is listed by section. Type the new price, then Publish. Use the search box to find an item fast.',
  ],
  [
    'Post a holiday or monthly special',
    'Monthly specials',
    'Click +, write it, and set a start and end date. It shows on the site only between those dates.',
  ],
  [
    'See an order request',
    'Orders (private)',
    'Open New orders. Change the status as you go (New, Confirmed, Done, Cancelled). Only you can see orders.',
  ],
  [
    'Add, pause or remove a coupon code',
    'Coupons (private)',
    'Click Add item to make a code. Choose percent or dollars off, and add dates or a minimum if you want. Turn off "Turned on" to pause one. Publishing is not needed, it saves right away.',
  ],
  [
    'Change delivery fees, rush fees, or the pickup and delivery times',
    'Website pages > Order page',
    'Open the Form tab. Weekday hours and weekend hours are separate.',
  ],
  [
    'Add, rename, hide or remove a flavor',
    'Flavors',
    'Click +  to add a new flavor, or open one to rename it. To take a flavor off the site without deleting it, switch on "Hide this flavor" and Publish. To put a flavor on a menu item, open the item under Website pages > Menu and add it under Classic or Specialty flavors.',
  ],
  [
    'Add a new menu item or reorder the menu',
    'Website pages > Menu',
    'Click Add item and pick a category. Drag with the handle to reorder.',
  ],
  [
    'Hide or show a menu item',
    'Website pages > Menu',
    'Open the item and switch on "Hide this item", then Publish. It comes off the Menu page, Home page and order form without being deleted. Switch it off and Publish to bring it back.',
  ],
  ['Add or remove gallery photos', 'Website pages > Gallery', 'Click Add item to upload. Drag to reorder.'],
  ['Edit the Meet Sam story or photo', 'Website pages > Meet Sam', 'Edit, then Publish.'],
  ['Change banner slides, sections or testimonials', 'Website pages > Home page', 'Edit, then Publish.'],
  [
    'Change phone, email, social links or the footer',
    'Settings & extras > Business info & site-wide wording',
    'Edit, then Publish.',
  ],
  [
    'Change the message customers see after ordering',
    'Website pages > Thank-you page',
    'Edit, then Publish.',
  ],
]

export function HowItWorks() {
  const router = useRouter()
  return (
    <div style={{padding: 32, overflowY: 'auto', height: '100%', boxSizing: 'border-box'}}>
      <div style={{...stack(32), maxWidth: 720, margin: '0 auto'}}>
        <header style={stack(12)}>
          <h1 style={{margin: 0, fontSize: 32}}>How this works</h1>
          <p style={text}>
            This is where you update everything on your website. There is nothing else to log into
            and nothing to install.
          </p>
        </header>

        <Section title="The 3 steps">
          <div style={{...card('rgba(60,180,100,.12)'), ...stack(10)}}>
            <p style={text}>
              <strong>1. Open</strong> the part of the site you want to change from the list on the
              left. The jobs you do most are at the top.
            </p>
            <p style={text}>
              <strong>2. Edit</strong> the text, price or photo. Your changes save automatically as
              a draft that only you can see.
            </p>
            <p style={text}>
              <strong>3. Click Publish</strong> (bottom right). Your website updates within a few
              seconds. You do not need to refresh anything.
            </p>
          </div>
        </Section>

        <Section title="Important">
          <div style={card('rgba(240,170,40,.15)')}>
            <p style={text}>
              <strong>Nothing goes live until you click Publish.</strong> If you edit something and
              the website did not change, you most likely forgot to publish.
            </p>
          </div>
        </Section>

        <Section title="Jump straight to">
          <div style={{display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))'}}>
            {quick.map(([title, hint, go]) => (
              <button
                key={go}
                type="button"
                onClick={() => router.navigateUrl({path: `/structure/${go}`})}
                style={{...card('transparent'), ...stack(4), textAlign: 'left', cursor: 'pointer', font: 'inherit', color: 'inherit'}}
              >
                <strong style={{fontSize: 16}}>{title}</strong>
                <span style={{fontSize: 14, opacity: 0.8}}>{hint}</span>
              </button>
            ))}
          </div>
        </Section>

        <Section title="What do I click?">
          <div style={stack(8)}>
            {rows.map(([task, where, how]) => (
              <div key={task} style={{...card('transparent'), ...stack(4)}}>
                <p style={{...text, fontWeight: 600}}>{task}</p>
                <p style={{...text, fontSize: 14, opacity: 0.8}}>
                  Open <strong>{where}</strong>. {how}
                </p>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Tips">
          <div style={stack(10)}>
            <p style={text}>
              • Prices are plain text. Type them exactly as you want them shown, like{' '}
              <code>$20/dozen</code> or <code>Ask for a quote</code>.
            </p>
            <p style={text}>
              • Order requests save here automatically, even if email is not set up. Check{' '}
              <strong>Orders (private)</strong> now and then.
            </p>
            <p style={text}>
              • Coupon codes are not case sensitive. A coupon comes off the items only, not delivery,
              rush or setup fees.
            </p>
            <p style={text}>
              • Photos: upload the original. The site shrinks it automatically so pages load fast.
            </p>
            <p style={text}>
              • Made a mistake? Open the document, click the clock icon (History) and restore an
              earlier version.
            </p>
            <p style={text}>
              • Want to see the result? Open your website in another tab. It updates on its own
              after you publish.
            </p>
          </div>
        </Section>

        <Section title="Something looks wrong?">
          <div style={stack(10)}>
            <p style={text}>
              • <strong>I changed it but the site did not.</strong> Click Publish (bottom right). If it
              says Published already, wait a few seconds.
            </p>
            <p style={text}>
              • <strong>The banner is not showing.</strong> Check that "Show the banner on the
              website" is on and that you published.
            </p>
            <p style={text}>
              • <strong>A price is missing on the Menu page.</strong> On Prices, check the item has a
              price typed in.
            </p>
            <p style={text}>
              • <strong>A coupon says it is not valid.</strong> Check the spelling, that "Turned on"
              is checked, and the dates.
            </p>
          </div>
        </Section>
      </div>
    </div>
  )
}
