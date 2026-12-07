// Builds an NDJSON file that imports the site's original (hardcoded) content into Sanity.
// Usage: node scripts/build-seed.mjs <output.ndjson>
// Then:  npx sanity dataset import <output.ndjson> production
import {existsSync, writeFileSync} from 'node:fs'
import {dirname, resolve} from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {randomBytes} from 'node:crypto'

process.env.PUBLIC_URL = ''
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const assets = resolve(root, 'public/assets')
const data = (f) => import(pathToFileURL(resolve(root, 'src/data', f)).href)
const {products} = await data('products.js')
const {cta} = await data('cta.js')
const {images} = await data('images.js')

const key = () => randomBytes(6).toString('hex')
const missing = []
const img = (file) => {
  const p = resolve(assets, file)
  if (!existsSync(p)) {
    missing.push(file)
    return undefined
  }
  return {_type: 'image', _sanityAsset: `image@${pathToFileURL(p).href}`}
}
const clean = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined && v !== ''))
const list = (v) =>
  (Array.isArray(v) ? v : typeof v === 'string' && v.trim() ? [v] : [])
    .map((s) => s.trim().replace(/,$/, '').trim())
    .filter(Boolean)

const docs = []

// Flavors are shared documents that menu items reference. Seed-only IDs so references resolve.
const flavorIds = new Map()
const flavorRef = (name) => {
  const k = name.toLowerCase()
  if (!flavorIds.has(k)) {
    const _id = `flavor-seed-${flavorIds.size + 1}`
    flavorIds.set(k, _id)
    docs.push({_id, _type: 'flavor', name})
  }
  return {_key: key(), _type: 'reference', _ref: flavorIds.get(k)}
}

// --- Menu & price list
const sizeKeys = ['rd6', 'rd8', 'rd10', 'rd12', 'sq6', 'sq8', 'sq10', 'sq12']
docs.push({
  _id: 'menu',
  _type: 'menu',
  items: products.map((p) => {
    const sizes = sizeKeys
      .filter((k) => p[`${k}_title`] && p[`${k}_price`])
      .map((k) => ({_key: key(), _type: 'size', label: p[`${k}_title`], price: p[`${k}_price`]}))
    const price = p.current_price
    return clean({
      _key: key(),
      _type: 'menuItem',
      title: p.title,
      category: p.isSpecialty ? 'specialty' : p.type,
      snippet: p.snippet === 'Snippet Here...' ? '' : p.snippet,
      description: p.description,
      price,
      priceAction: price === 'Ask for a quote' ? 'quote' : price === 'Schedule an appointment' ? 'schedule' : 'order',
      classicPrice: p.classic_price,
      specialtyPrice: p.specialty_price,
      sizes: sizes.length ? sizes : undefined,
      flavors: list(p.flavors).length ? list(p.flavors).map(flavorRef) : undefined,
      specialtyFlavors: list(p.specialty_flavors).length ? list(p.specialty_flavors).map(flavorRef) : undefined,
      image: p.image ? img(p.image) : undefined,
      isFeatured: !!p.isFeatured,
      isBestSeller: !!p.isBestSeller,
    })
  }),
})

// --- Gallery
docs.push({
  _id: 'galleryPage',
  _type: 'galleryPage',
  images: images.map((i) => ({
    _key: key(),
    _type: 'galleryImage',
    image: img(i.src.replace(/^\/assets\//, '')),
    ...(i.caption ? {caption: i.caption} : {}),
  })),
})

// --- Home page
const slides = [
  ['Welcome to SS&T', 'See Our Menu', 'full-menu', 'hero_menu2.png'],
  ['Meet Sam', 'Learn Her Story', 'meet-sam', 'hero_about3.png'],
  ['We ❤️ Desserts', 'Browse Gallery', 'gallery', 'hero_gallery2.png'],
]
docs.push({
  _id: 'homePage',
  _type: 'homePage',
  heroSlides: slides.map(([heading, buttonText, buttonLink, file]) => ({
    _key: key(),
    _type: 'heroSlide',
    heading,
    buttonText,
    buttonLink,
    image: img(file),
  })),
  ctaBlocks: cta.map((c) =>
    clean({
      _key: key(),
      _type: 'ctaBlock',
      heading: c.title,
      message: c.message,
      linkText: c.byLine,
      linkTarget: c.byLine ? c.byline_link.replace(/^\//, '') : undefined,
      image: img(c.image),
      imageAlt: c.alt,
    }),
  ),
  testimonials: [
    ['Super Talented', 'The Lemon squares are to die for. This young lady is super talented!!!!', 'Lakiskus'],
    ['😍 🍌 🧁 😍', 'If you like banana pudding, you’ll love her banana pudding cupcakes.', 'R. Campbell'],
    ['Best cupcakes...', 'Sam’s S&T has some of the best cupcakes that I have ever tasted.', 'Mom'],
  ].map(([headline, quote, author]) => ({_key: key(), _type: 'testimonial', headline, quote, author})),
})

// --- Meet Sam
docs.push({
  _id: 'meetSam',
  _type: 'meetSam',
  heading: 'Meet Sam',
  photo: img('about.jpg'),
  bio: 'Always intrigued by desserts and the details of a cake, I have had the dream of baking and designing cakes; a dream I have only share with a selected few. But, how can one go into a baking business not baking on a normal basis and have never touched fondant? Invest in classes!!! Taking Wilton classes at JoAnn Craft Store is where the fun began. My biggest test was baking my niece’s birthday cake in 2016 (Monster High Cake). The cake tasted as good as it looked and at that moment, I knew this is what I was called to do. Even with working a full time job, I learned how to balance the two (banking and baking) and still get the job done. In November 2017, I took the Cottage Food Course in order to bake from home and received my certificate in December 2017. With the help and support of friends and family, I have committed myself to building my brand: A brand of bringing a smile and happiness to everyone who loves desserts. So, welcome to Sam’s Sweets & Treats, where we bring you “A Taste of Happiness”.',
})

// --- Thank you page
docs.push({
  _id: 'thankYouPage',
  _type: 'thankYouPage',
  heading: 'Thank You',
  body: "We appreciate you choosing Sam's Sweets and Treats!\n\nWe will review your order information and contact you within 48 hrs. to provide a final quote and confirm your information (if required).\n\nHave a great day!\n\n😍🍰🎂🍪😍\n\nYour Friendly Neighborhood Baker,\nSam",
})

// --- Site settings
docs.push({
  _id: 'siteSettings',
  _type: 'siteSettings',
  businessName: "Sam's Sweets & Treats",
  email: 'orders@samsweetsandtreats.com',
  phone: '205-719-6670',
  facebookUrl: 'https://www.facebook.com/samsweetstreats',
  instagramUrl: 'https://www.instagram.com/samsweetstreats/',
  orderFormUrl: 'https://form.jotform.com/201154754968160',
  priceListNote: 'Note: Additional fees apply for decor on desserts.\n(Ex. toppers, fondant, accessories, etc.)',
  copyrightStartYear: 2015,
})

const out = process.argv[2]
if (!out) throw new Error('Pass an output path')
writeFileSync(out, docs.map((d) => JSON.stringify(d)).join('\n') + '\n')
console.log(`Wrote ${docs.length} documents to ${out}`)
if (missing.length) console.warn('Skipped missing image files:', [...new Set(missing)].join(', '))
