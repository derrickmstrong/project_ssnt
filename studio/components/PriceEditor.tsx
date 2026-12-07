import {useEffect, useState} from 'react'
import type {CSSProperties} from 'react'
import {set, unset, useClient} from 'sanity'
import type {ArrayOfObjectsInputProps} from 'sanity'

// Every menu item and its prices on one screen, grouped by menu section.
// The saved value is still the plain "entries" list on the Prices document
// (one row per item, matched to the menu item by name), so the website reads it
// exactly as before. Menu items are listed automatically, so a new item shows up here.

type Size = {_key: string; _type: 'size'; label?: string; price?: string}
type Entry = {
  _key: string
  _type: 'priceEntry'
  item?: string
  price?: string
  priceAction?: string
  classicPrice?: string
  specialtyPrice?: string
  sizes?: Size[]
}
type MenuRow = {title?: string; category?: string}

const SECTIONS = [
  {value: 'sweet', title: 'Sweets'},
  {value: 'treat', title: 'Treats'},
  {value: 'specialty', title: 'Specialty'},
]

const norm = (s?: string) => (s || '').trim().toLowerCase()
const key = () => Math.random().toString(36).slice(2, 12)

const border = '1px solid var(--card-border-color, rgba(128,128,128,.3))'
const box: CSSProperties = {border, borderRadius: 6, padding: 16, display: 'grid', gap: 12}
const field: CSSProperties = {
  font: 'inherit',
  padding: '8px 10px',
  borderRadius: 4,
  border,
  background: 'var(--card-bg-color, transparent)',
  color: 'inherit',
  width: '100%',
  boxSizing: 'border-box',
}
const label: CSSProperties = {fontSize: 12, opacity: 0.7, marginBottom: 4, display: 'block'}
const button: CSSProperties = {font: 'inherit', fontSize: 13, padding: '6px 10px', borderRadius: 4, border, background: 'transparent', color: 'inherit', cursor: 'pointer'}

const Labeled = ({text, children}: {text: string; children: React.ReactNode}) => (
  <label style={{display: 'block'}}>
    <span style={label}>{text}</span>
    {children}
  </label>
)

export function PriceEditor(props: ArrayOfObjectsInputProps) {
  const client = useClient({apiVersion: '2024-01-01'})
  const [menu, setMenu] = useState<MenuRow[] | null>(null)
  const [search, setSearch] = useState('')
  const entries = ((props.value as Entry[] | undefined) || []) as Entry[]

  useEffect(() => {
    let live = true
    client
      .fetch<MenuRow[]>(`coalesce(*[_id=="drafts.menu"][0], *[_id=="menu"][0]).items[]{title, category}`)
      .then((rows) => live && setMenu(rows || []))
      .catch(() => live && setMenu([]))
    return () => {
      live = false
    }
  }, [client])

  const save = (next: Entry[]) => props.onChange(next.length ? set(next) : unset())

  const patch = (itemTitle: string, change: Partial<Entry>) => {
    const at = entries.findIndex((e) => norm(e.item) === norm(itemTitle))
    if (at === -1) {
      save([...entries, {_key: key(), _type: 'priceEntry', item: itemTitle, priceAction: 'order', ...change}])
    } else {
      save(entries.map((e, i) => (i === at ? {...e, ...change} : e)))
    }
  }

  if (menu === null) return <p>Loading menu items…</p>

  const known = new Set(menu.map((m) => norm(m.title)))
  const orphans = entries.filter((e) => e.item && !known.has(norm(e.item)))

  const card = (title: string) => {
    const entry = entries.find((e) => norm(e.item) === norm(title)) || ({} as Entry)
    const sizes = entry.sizes || []
    const setSize = (i: number, change: Partial<Size>) =>
      patch(title, {sizes: sizes.map((s, k) => (k === i ? {...s, ...change} : s))})
    return (
      <div key={title} style={box}>
        <strong style={{fontSize: 16}}>{title}</strong>
        <div style={{display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))'}}>
          <Labeled text='Price'>
            <input style={field} value={entry.price || ''} placeholder='$20/dozen, Ask for a quote…' onChange={(e) => patch(title, {price: e.target.value})} />
          </Labeled>
          <Labeled text='Classic price (optional)'>
            <input style={field} value={entry.classicPrice || ''} onChange={(e) => patch(title, {classicPrice: e.target.value})} />
          </Labeled>
          <Labeled text='Specialty price (optional)'>
            <input style={field} value={entry.specialtyPrice || ''} onChange={(e) => patch(title, {specialtyPrice: e.target.value})} />
          </Labeled>
          <Labeled text='Order button'>
            <select style={field} value={entry.priceAction || 'order'} onChange={(e) => patch(title, {priceAction: e.target.value})}>
              <option value='order'>Order Now</option>
              <option value='quote'>Request Quote (opens email)</option>
              <option value='schedule'>Schedule Now (opens email)</option>
            </select>
          </Labeled>
        </div>
        <div style={{display: 'grid', gap: 8}}>
          <span style={label}>Size options (optional)</span>
          {sizes.map((s, i) => (
            <div key={s._key} style={{display: 'grid', gap: 8, gridTemplateColumns: '2fr 1fr auto'}}>
              <input style={field} value={s.label || ''} placeholder='8" Round' onChange={(e) => setSize(i, {label: e.target.value})} />
              <input style={field} value={s.price || ''} placeholder='$65' onChange={(e) => setSize(i, {price: e.target.value})} />
              <button type='button' style={button} onClick={() => patch(title, {sizes: sizes.filter((_, k) => k !== i)})}>
                Remove
              </button>
            </div>
          ))}
          <div>
            <button type='button' style={button} onClick={() => patch(title, {sizes: [...sizes, {_key: key(), _type: 'size', label: '', price: ''}]})}>
              + Add size
            </button>
          </div>
        </div>
      </div>
    )
  }

  const q = norm(search)
  return (
    <div style={{display: 'grid', gap: 28}}>
      <div style={{...box, gap: 8}}>
        <p style={{margin: 0, lineHeight: 1.5}}>
          Type the new price, then click <strong>Publish</strong> (bottom right). The price on the
          Menu page changes within seconds. Type prices exactly as they should show, for example{' '}
          <code>$20/dozen</code> or <code>Ask for a quote</code>. Only fill in Classic and Specialty
          prices for items that have two price levels. Use Size options for things like 8&quot; Round.
        </p>
        <input
          style={field}
          type='search'
          value={search}
          placeholder='Search for an item…'
          aria-label='Search for an item'
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      {SECTIONS.map((s) => {
        const items = menu.filter((m) => m.title && (m.category || 'sweet') === s.value && (!q || norm(m.title).includes(q)))
        if (!items.length) return null
        return (
          <section key={s.value} style={{display: 'grid', gap: 12}}>
            <h2 style={{margin: 0, fontSize: 20}}>{s.title}</h2>
            {items.map((m) => card(m.title as string))}
          </section>
        )
      })}
      {q && !menu.some((m) => norm(m.title).includes(q)) ? <p style={{margin: 0, opacity: 0.8}}>No menu item matches &quot;{search}&quot;.</p> : null}
      {orphans.length ? (
        <section style={{display: 'grid', gap: 12}}>
          <h2 style={{margin: 0, fontSize: 20}}>Not matched to a menu item</h2>
          <p style={{margin: 0, opacity: 0.8}}>
            These rows do not match any item name on the Menu, so they are not shown on the site. Rename the item on the Menu or remove the row.
          </p>
          {orphans.map((o) => (
            <div key={o._key} style={{...box, gridTemplateColumns: '1fr auto', alignItems: 'center'}}>
              <span>
                {o.item} {o.price ? `· ${o.price}` : ''}
              </span>
              <button type='button' style={button} onClick={() => save(entries.filter((e) => e._key !== o._key))}>
                Remove row
              </button>
            </div>
          ))}
        </section>
      ) : null}
    </div>
  )
}
