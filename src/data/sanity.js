// Minimal Sanity client: one public, read-only GROQ request via the CDN.
// No dependencies, and no secrets (the dataset is public by design).
const PROJECT_ID = 'ivv3dymp';
const DATASET = 'production';
const API_VERSION = '2025-01-01';

export const QUERY = `{
  "settings": *[_id == "siteSettings"][0]{
    businessName, email, phone, facebookUrl, instagramUrl,
    orderFormUrl, priceListNote, copyrightStartYear
  },
  "menu": *[_id == "menu"][0].items[]{
    title, category, snippet, description, price, priceAction,
    classicPrice, specialtyPrice, "sizes": sizes[]{label, price},
    "flavors": flavors[]->name, "specialtyFlavors": specialtyFlavors[]->name,
    "imageUrl": image.asset->url,
    isFeatured, isBestSeller
  },
  "gallery": *[_id == "galleryPage"][0].images[]{
    caption, "url": image.asset->url,
    "w": image.asset->metadata.dimensions.width,
    "h": image.asset->metadata.dimensions.height
  },
  "home": *[_id == "homePage"][0]{
    "heroSlides": heroSlides[]{
      heading, buttonText, buttonLink, "imageUrl": image.asset->url
    },
    "ctaBlocks": ctaBlocks[]{
      heading, message, linkText, linkTarget,
      "imageUrl": image.asset->url, imageAlt
    },
    "testimonials": testimonials[]{headline, quote, author}
  },
  "meetSam": *[_id == "meetSam"][0]{
    heading, bio, "photoUrl": photo.asset->url
  },
  "thankYou": *[_id == "thankYouPage"][0]{heading, body},
  "specials": *[_type == "special" && startDate <= $today && endDate >= $today]
    | order(startDate asc){title, body, startDate, endDate}
}`;

// Sanity's image CDN resizes on the fly. SVGs are served as-is.
const sized = (url, width) =>
  !url || /\.svg$/i.test(url) ? url || '' : `${url}?w=${width}&auto=format`;

export const today = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// Turns the raw Sanity response into the shape the components use.
const shape = (raw) => {
  const out = {};
  if (raw.settings) {
    out.settings = Object.fromEntries(
      Object.entries(raw.settings).filter(([, v]) => v !== null && v !== '')
    );
  }
  if (raw.menu && raw.menu.length) {
    out.menu = raw.menu.map((m) => ({
      ...m,
      sizes: m.sizes || [],
      // A flavor deleted in Sanity leaves a null behind; drop those.
      flavors: (m.flavors || []).filter(Boolean),
      specialtyFlavors: (m.specialtyFlavors || []).filter(Boolean),
      imageUrl: sized(m.imageUrl, 800),
    }));
  }
  if (raw.gallery && raw.gallery.length) {
    out.gallery = raw.gallery
      .filter((g) => g.url)
      .map((g) => ({
        src: sized(g.url, 1600),
        medium: sized(g.url, 900),
        thumbnail: sized(g.url, 500),
        thumbnailWidth: 500,
        thumbnailHeight: g.w && g.h ? Math.round((500 * g.h) / g.w) : 500,
        caption: g.caption || '',
      }));
  }
  if (raw.home) {
    const home = {};
    if (raw.home.heroSlides && raw.home.heroSlides.length) {
      home.heroSlides = raw.home.heroSlides.map((s) => ({
        ...s,
        imageUrl: sized(s.imageUrl, 1600),
      }));
    }
    if (raw.home.ctaBlocks && raw.home.ctaBlocks.length) {
      home.ctaBlocks = raw.home.ctaBlocks.map((c) => ({
        ...c,
        imageUrl: sized(c.imageUrl, 700),
      }));
    }
    if (raw.home.testimonials && raw.home.testimonials.length) {
      home.testimonials = raw.home.testimonials;
    }
    out.home = home;
  }
  if (raw.meetSam) {
    out.meetSam = { ...raw.meetSam, photoUrl: sized(raw.meetSam.photoUrl, 1000) };
  }
  if (raw.thankYou) out.thankYou = raw.thankYou;
  // Specials have no bundled fallback: an empty list is a valid answer.
  out.specials = raw.specials || [];
  return out;
};

// `fresh` skips the CDN. Used right after a publish event, because the CDN can
// lag behind by a few seconds while the live API is always current.
export const fetchContent = async (signal, fresh = false) => {
  const params = new URLSearchParams({
    query: QUERY,
    $today: JSON.stringify(today()),
  });
  const host = fresh ? 'api' : 'apicdn';
  const url = `https://${PROJECT_ID}.${host}.sanity.io/v${API_VERSION}/data/query/${DATASET}?${params}`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Sanity responded ${res.status}`);
  const { result } = await res.json();
  if (!result) throw new Error('Sanity returned no result');
  return shape(result);
};

// Opens a server-sent-events stream that fires whenever a document is
// published or changed. Drafts are ignored. Returns a function that closes it.
// Browsers without EventSource just don't get live pushes (polling still works).
export const listenForChanges = (onChange) => {
  if (typeof window === 'undefined' || !window.EventSource) return () => {};
  const params = new URLSearchParams({
    query: '*[!(_id in path("drafts.**"))]',
    includeResult: 'false',
    visibility: 'query',
  });
  const source = new window.EventSource(
    `https://${PROJECT_ID}.api.sanity.io/v${API_VERSION}/data/listen/${DATASET}?${params}`
  );
  source.addEventListener('mutation', onChange);
  return () => source.close();
};
