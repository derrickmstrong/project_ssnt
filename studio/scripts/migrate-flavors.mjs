// One-time migration: turns the menu's plain-text flavors into shared "flavor" documents
// and replaces the text with references to them.
// Run: npx sanity exec scripts/migrate-flavors.mjs --with-user-token
import {getCliClient} from 'sanity/cli'
import {randomBytes} from 'node:crypto'

const client = getCliClient({apiVersion: '2025-01-01'})
const key = () => randomBytes(6).toString('hex')

const existing = await client.fetch('*[_type == "flavor"]{_id, name}')
const idByName = new Map(existing.map((f) => [f.name.toLowerCase(), f._id]))

const idFor = async (name) => {
  const k = name.toLowerCase()
  if (!idByName.has(k)) {
    const doc = await client.create({_type: 'flavor', name})
    idByName.set(k, doc._id)
  }
  return idByName.get(k)
}

const toRefs = async (list) => {
  if (!Array.isArray(list)) return undefined
  const refs = []
  for (const entry of list) {
    if (typeof entry === 'string') {
      // Already-migrated entries are objects; only convert plain strings.
      refs.push({_key: key(), _type: 'reference', _ref: await idFor(entry)})
    } else {
      refs.push(entry)
    }
  }
  return refs.length ? refs : undefined
}

// The published menu and any open draft of it (Studio creates drafts when someone edits).
for (const id of ['menu', 'drafts.menu']) {
  const menu = await client.getDocument(id)
  if (!menu) continue
  const items = []
  for (const item of menu.items || []) {
    const next = {...item}
    const flavors = await toRefs(item.flavors)
    const specialtyFlavors = await toRefs(item.specialtyFlavors)
    if (flavors) next.flavors = flavors
    else delete next.flavors
    if (specialtyFlavors) next.specialtyFlavors = specialtyFlavors
    else delete next.specialtyFlavors
    items.push(next)
  }
  await client.patch(id).set({items}).commit()
  console.log(`${id}: updated ${items.length} menu items`)
}
console.log(`${idByName.size} flavors total`)
