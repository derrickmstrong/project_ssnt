import type {CSSProperties, ReactNode} from 'react'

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

const rows: [string, string, string][] = [
  ['Change a price', 'Prices', 'Every menu item is listed by section. Change the price, then Publish.'],
  [
    'Add a flavor to a menu item',
    'Full Menu & Price List',
    'Open the item. Under Classic or Specialty Flavors click Add item and pick from the list. If the flavor is not there, choose Create new. Then Publish.',
  ],
  [
    'Add a new menu item',
    'Full Menu & Price List',
    'Click Add item at the bottom and pick a category (Sweets, Treats or Specialty).',
  ],
  [
    'Remove or reorder items',
    'Full Menu & Price List',
    'Drag with the handle on the left, or use the ... menu to delete.',
  ],
  ['Add or remove gallery photos', 'Gallery', 'Click Add item to upload. Drag to reorder.'],
  ['Edit the Meet Sam story or photo', 'Meet Sam', 'Edit, then Publish.'],
  [
    'Change banner slides, home page sections or testimonials',
    'Home Page',
    'Edit, then Publish.',
  ],
  [
    'Post a holiday or monthly special',
    'Monthly Specials',
    'Click +, then add a start and end date. It shows on the site only between those dates.',
  ],
  [
    'Change phone, email, social links or the order form link',
    'Contact & Site Settings',
    'Edit, then Publish.',
  ],
  [
    'Change the message customers see after ordering',
    'Thank You Page',
    'Edit, then Publish.',
  ],
]

export function HowItWorks() {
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
              left.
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
              • A menu item's <strong>Order Button</strong> controls whether the price list says
              Order Now, Request Quote or Schedule Now.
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
      </div>
    </div>
  )
}
