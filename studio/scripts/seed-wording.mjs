// Copies the site's current built-in wording into Sanity so editors see it in the Studio.
// Additive only: it fills fields that are still empty (setIfMissing) and never overwrites
// anything an editor has already written. Documents that don't exist yet are created.
//
// Usage (from /studio):
//   npx esbuild ../src/data/fallback.js --bundle --format=esm --define:process.env.PUBLIC_URL='""' --outfile=/tmp/ssnt-fallback.mjs
//   npx sanity exec scripts/seed-wording.mjs --with-user-token -- /tmp/ssnt-fallback.mjs [--dry]
import {getCliClient} from 'sanity/cli'
import {pathToFileURL} from 'node:url'

const [bundle, flag] = process.argv.slice(2).filter((a) => !a.startsWith('--') || a === '--dry')
const dry = process.argv.includes('--dry')
const {fallback: f} = await import(pathToFileURL(bundle).href)

const plain = (obj, keys) =>
  Object.fromEntries(
    Object.entries(obj)
      .filter(([k]) => !keys || keys.includes(k))
      .filter(([, v]) => ['string', 'number', 'boolean'].includes(typeof v) && v !== '')
  )

const keyed = (items) => items.map((it, i) => ({_key: `seed${i}`, ...it}))
const plan = {
  siteSettings: {type: 'siteSettings', fields: plain(f.settings, [
    'orderButtonLabel','navMenuLabel','navGalleryLabel','navMeetLabel','navContactLabel',
    'specialsBarText','specialsDialogTitle','quoteLinkText','scheduleLinkText','footerTagline',
    'footerExploreHeading','footerContactHeading','announcementEnabled','announcementTone',
  ])},
  homePage: {type: 'homePage', arrays: {howItWorksSteps: keyed(f.home.howItWorksSteps)}, fields: plain(f.home, [
    'heroHeading','heroTagline','testimonialsHeading','instagramHeading','instagramText','instagramButtonText','howItWorksHeading',
  ])},
  menu: {type: 'menu', fields: plain(f.menuText)},
  galleryPage: {type: 'galleryPage', fields: plain(f.galleryText)},
  meetSam: {type: 'meetSam', fields: plain(f.meetSam, [
    'photoFadePercent','photoWidthPercent','primaryButtonText','secondaryButtonText',
  ])},
  thankYouPage: {type: 'thankYouPage', fields: plain(f.thankYou, ['homeButtonText','galleryButtonText'])},
  contactPage: {type: 'contactPage', fields: plain(f.contact)},
  orderPage: {type: 'orderPage', fields: plain(f.orderPage)},
}

const client = getCliClient({apiVersion: '2025-01-01'})
for (const [id, {type, fields: plainFields, arrays = {}}] of Object.entries(plan)) {
  const fields = {...plainFields, ...arrays}
  const existing = await client.fetch('*[_id == $id][0]', {id})
  const missing = Object.keys(fields).filter((k) => existing?.[k] === undefined || existing?.[k] === null)
  console.log(`${id}: ${existing ? 'exists' : 'NEW'}, filling ${missing.length}/${Object.keys(fields).length} fields`, missing.join(', '))
  if (dry || (!missing.length && existing)) continue
  await client
    .transaction()
    .createIfNotExists({_id: id, _type: type})
    .patch(id, (p) => p.setIfMissing(fields))
    .commit()
}
console.log(dry ? 'Dry run: nothing written.' : 'Done.')
