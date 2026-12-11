import { ORDER_FORM_TEXT } from './orderFormText';

// Minimal Sanity client: one public, read-only GROQ request via the CDN.
// No dependencies, and no secrets (the dataset is public by design).
const PROJECT_ID = 'ivv3dymp';
const DATASET = 'production';
const API_VERSION = '2025-01-01';

const ORDER_FORM_FIELDS = Object.keys(ORDER_FORM_TEXT).map((k) => `form_${k}`).join(', ');

export const QUERY = `{
  "settings": *[_id == "siteSettings"][0]{
    businessName, email, phone, facebookUrl, instagramUrl,
    orderFormUrl, priceListNote,
    announcementEnabled, announcementText, announcementLinkText, announcementLinkUrl, announcementTone, copyrightStartYear,
    orderButtonLabel, navMenuLabel, navGalleryLabel, navMeetLabel, seoDescription, notFoundHeading, notFoundText, notFoundButton, navFaqLabel, navContactLabel,
    specialsBarText, specialsDialogTitle, quoteLinkText, scheduleLinkText,
    footerTagline, footerExploreHeading, footerContactHeading, creditLead, creditName, creditUrl
  },
  "announcement": *[_id == "announcement"][0]{enabled, text, tone, linkText, linkUrl},
  "menuText": *[_id == "menu"][0]{
    pageHeading, sweetHeading, treatHeading, specialtyHeading,
    flavorsHeading, flavorsNote, sizesHeading, noteHeading,
    "sweetImageUrl": sweetImage.asset->url, "treatImageUrl": treatImage.asset->url,
    "specialtyImageUrl": specialtyImage.asset->url
  },
  "galleryText": *[_id == "galleryPage"][0]{
    heading, intro, orderTileHeading, orderTileButton, instagramTileText, photosPerPage
  },
  "contact": *[_id == "contactPage"][0]{
    heading, intro, phoneLabel, emailLabel, socialLabel, socialHeading,
    orderCardHeading, orderCardBody, orderCardButton, menuLinkLead, menuLinkText
  },
  "orderPage": *[_id == "orderPage"][0]{heading, intro, quantityOptions, tableSetupFee, weekdayStartHour, weekdayEndHour, weekendStartHour, weekendEndHour, standardLeadDays, rushMinDays, rushFee, rushFeeLarge, deliveryMaxMiles, deliveryFreeMiles, deliveryStepMiles, deliveryFeePerStep, "deliveryZones": deliveryZones[]{label, fee, startingAt, zip}, ${ORDER_FORM_FIELDS}},
  "faq": *[_id == "faqPage"][0]{heading, intro, ctaHeading, ctaBody, ctaButton, "items": items[]{question, answer}},
  "menu": *[_id == "menu"][0].items[hidden != true]{
    title, category, snippet, description, price, priceAction,
    classicPrice, specialtyPrice, "sizes": sizes[]{label, price},
    "flavors": flavors[@->hidden != true]->name, "specialtyFlavors": specialtyFlavors[@->hidden != true]->name,
    "imageUrl": image.asset->url,
    rushLarge, orderQuantityLabel, orderDesignIdeas, orderFlavorPick, orderFlavorsFrom, "orderExtras": orderExtras[]{label, options, optional},
    isFeatured, isBestSeller
  },
  "priceList": *[_id == "priceList"][0].entries[]{
    item, price, priceAction, classicPrice, specialtyPrice, "sizes": sizes[]{label, price}
  },
  "gallery": *[_id == "galleryPage"][0].images[]{
    caption, "url": image.asset->url,
    "w": image.asset->metadata.dimensions.width,
    "h": image.asset->metadata.dimensions.height
  },
  "home": *[_id == "homePage"][0]{
    heroHeading, heroTagline, featuredHeading,
    instagramHeading, instagramText, instagramButtonText, instagramPosts,
    howItWorksHeading,
    "howItWorksSteps": howItWorksSteps[]{title, text},
    "heroSlides": heroSlides[]{
      heading, buttonText, buttonLink, "imageUrl": image.asset->url
    },
    "ctaBlocks": ctaBlocks[]{
      heading, message, linkText, linkTarget,
      "imageUrl": image.asset->url, imageAlt
    },
    "testimonials": testimonials[]{headline, quote, author},
    testimonialsHeading
  },
  "meetSam": *[_id == "meetSam"][0]{
    heading, intro, body, bio, "photoUrl": photo.asset->url,
    "photoHotspot": photo.hotspot{x, y},
    photoFadePercent, photoOpacityPercent, photoVerticalPercent, photoWidthPercent, primaryButtonText, secondaryButtonText
  },
  "thankYou": *[_id == "thankYouPage"][0]{heading, body, recapHeading, contactLine, homeButtonText, galleryButtonText},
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

// Drops empty values so the bundled defaults show through. (0 is a real value.)
const compact = (obj) =>
  Object.fromEntries(
    Object.entries(obj || {}).filter(([, v]) => v !== null && v !== undefined && v !== '')
  );

// Turns the raw Sanity response into the shape the components use.
const shape = (raw) => {
  const out = {};
  if (raw.settings) out.settings = compact(raw.settings);
  // The Announcement banner document, once published, replaces the old Site Settings fields.
  if (raw.announcement) {
    const a = raw.announcement;
    out.settings = {
      ...(out.settings || {}),
      announcementEnabled: a.enabled === true,
      announcementText: a.text || '',
      announcementLinkText: a.linkText || '',
      announcementLinkUrl: a.linkUrl || '',
      ...(a.tone ? { announcementTone: a.tone } : {}),
    };
  }
  if (raw.menuText) {
    out.menuText = compact(raw.menuText);
    ['sweet', 'treat', 'specialty'].forEach((k) => {
      const key = `${k}ImageUrl`;
      if (out.menuText[key]) out.menuText[key] = sized(out.menuText[key], 1600);
    });
  }
  if (raw.galleryText) out.galleryText = compact(raw.galleryText);
  if (raw.contact) out.contact = compact(raw.contact);
  if (raw.orderPage) {
    const { heading, intro, quantityOptions, deliveryZones, tableSetupFee, weekdayStartHour, weekdayEndHour, weekendStartHour, weekendEndHour, standardLeadDays, rushMinDays, rushFee, rushFeeLarge, deliveryMaxMiles, deliveryFreeMiles, deliveryStepMiles, deliveryFeePerStep, ...rest } = raw.orderPage;
    const formText = {};
    Object.keys(ORDER_FORM_TEXT).forEach((k) => {
      if (rest[`form_${k}`]) formText[k] = rest[`form_${k}`];
    });
    out.orderPage = compact({ heading, intro });
    out.orderPage.formText = formText;
    if (quantityOptions && quantityOptions.length) out.orderPage.quantityOptions = quantityOptions.filter(Boolean);
    if (deliveryZones && deliveryZones.length) out.orderPage.deliveryZones = deliveryZones.filter((z) => z && z.label);
    if (typeof tableSetupFee === 'number') out.orderPage.tableSetupFee = tableSetupFee;
    Object.entries({ weekdayStartHour, weekdayEndHour, weekendStartHour, weekendEndHour, standardLeadDays, rushMinDays, rushFee, rushFeeLarge, deliveryMaxMiles, deliveryFreeMiles, deliveryStepMiles, deliveryFeePerStep }).forEach(([k, v]) => {
      if (typeof v === 'number') out.orderPage[k] = v;
    });
  }
  if (raw.faq) {
    out.faq = compact(raw.faq);
    if (!(raw.faq.items || []).length) delete out.faq.items;
  }
  if (raw.menu && raw.menu.length) {
    out.menu = raw.menu.map((m) => ({
      ...m,
      sizes: m.sizes || [],
      // A flavor deleted in Sanity leaves a null behind; drop those.
      flavors: (m.flavors || []).filter(Boolean),
      specialtyFlavors: (m.specialtyFlavors || []).filter(Boolean),
      orderExtras: (m.orderExtras || []).filter((e) => e && e.label && (e.options || []).length),
      imageUrl: sized(m.imageUrl, 800),
    }));
    // The Prices document wins over anything typed on the item itself.
    const byName = new Map((raw.priceList || []).filter((e) => e && e.item).map((e) => [e.item.trim().toLowerCase(), e]));
    out.menu = out.menu.map((m) => {
      const e = byName.get((m.title || '').trim().toLowerCase());
      if (!e) return m;
      return {
        ...m,
        price: e.price || '',
        priceAction: e.priceAction || m.priceAction,
        classicPrice: e.classicPrice || '',
        specialtyPrice: e.specialtyPrice || '',
        sizes: e.sizes || [],
      };
    });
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
    if (raw.home.testimonialsHeading) home.testimonialsHeading = raw.home.testimonialsHeading;
    ['heroHeading', 'heroTagline', 'featuredHeading', 'instagramHeading', 'instagramText', 'instagramButtonText', 'howItWorksHeading'].forEach((k) => {
      if (raw.home[k]) home[k] = raw.home[k];
    });
    if (Array.isArray(raw.home.instagramPosts) && raw.home.instagramPosts.length) {
      home.instagramPosts = raw.home.instagramPosts.filter(Boolean);
    }
    if (raw.home.howItWorksSteps && raw.home.howItWorksSteps.length) {
      home.howItWorksSteps = raw.home.howItWorksSteps;
    }
    out.home = home;
  }
  if (raw.meetSam) {
    const { photoHotspot, ...rest } = raw.meetSam;
    out.meetSam = compact({
      ...rest,
      photoUrl: sized(raw.meetSam.photoUrl, 1400),
      // Sanity's hotspot is the point to keep in view, as 0-1 fractions.
      photoFocus: photoHotspot
        ? `${Math.round(photoHotspot.x * 100)}% ${Math.round(photoHotspot.y * 100)}%`
        : undefined,
    });
  }
  if (raw.thankYou) out.thankYou = compact(raw.thankYou);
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
