import {getCliClient} from 'sanity/cli'
const client = getCliClient({apiVersion: '2025-01-01'})
const docs = await client.fetch('*[_type in ["menu","homePage","galleryPage","siteSettings","meetSam","thankYouPage","special","flavor"]]')
const problems = []
const walk = (v, path, docId) => {
  if (Array.isArray(v)) {
    v.forEach((x, i) => {
      const bad =
        x === null || typeof x !== 'object' ? `non-object (${JSON.stringify(x)?.slice(0, 40)})` : !x._key ? 'missing _key' : null
      if (bad) problems.push(`${docId} ${path}[${i}]: ${bad}`)
      walk(x, `${path}[${i}]`, docId)
    })
  } else if (v && typeof v === 'object') {
    for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`, docId)
  }
}
for (const d of docs) walk(d, '', `${d._type}:${d._id}`)
console.log(docs.length, 'docs scanned;', problems.length, 'problems')
console.log(problems.slice(0, 30).join('\n'))
