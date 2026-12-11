// Fallback content, used only when Sanity can't be reached (offline, API outage, etc.).
// The live site reads from Sanity first. See ./ContentContext.js.
import { products } from './products';
import { cta } from './cta';
import { orderFormDefaults } from './orderFormText';
import { ORDER_OPTIONS, QUANTITY_OPTIONS, DELIVERY_ZONES, TABLE_SETUP_FEE, WEEKDAY_START_HOUR, WEEKDAY_END_HOUR, WEEKEND_START_HOUR, WEEKEND_END_HOUR, STANDARD_LEAD_BUSINESS_DAYS, RUSH_MIN_DAYS, RUSH_FEE, RUSH_FEE_LARGE, RUSH_LARGE_ITEMS } from './orderOptions';
import { images } from './images';

const asset = (file) => `${process.env.PUBLIC_URL}/assets/${file}`;

const list = (v) =>
  (Array.isArray(v) ? v : typeof v === 'string' && v.trim() ? [v] : [])
    .map((s) => s.trim().replace(/,$/, '').trim())
    .filter(Boolean);

const SIZE_KEYS = ['rd6', 'rd8', 'rd10', 'rd12', 'sq6', 'sq8', 'sq10', 'sq12'];

const menu = products.map((p) => ({
  title: p.title,
  category: p.isSpecialty ? 'specialty' : p.type,
  snippet: p.snippet === 'Snippet Here...' ? '' : p.snippet,
  description: p.description,
  price: p.current_price,
  priceAction:
    p.current_price === 'Ask for a quote'
      ? 'quote'
      : p.current_price === 'Schedule an appointment'
      ? 'schedule'
      : 'order',
  classicPrice: p.classic_price,
  specialtyPrice: p.specialty_price,
  sizes: SIZE_KEYS.filter((k) => p[`${k}_title`] && p[`${k}_price`]).map(
    (k) => ({ label: p[`${k}_title`], price: p[`${k}_price`] })
  ),
  flavors: list(p.flavors),
  specialtyFlavors: list(p.specialty_flavors),
  imageUrl: p.image && p.image !== 'drip.jpg' ? asset(p.image) : '',
  isFeatured: !!p.isFeatured,
  isBestSeller: !!p.isBestSeller,
  orderQuantityLabel: (ORDER_OPTIONS[p.title] || {}).quantityLabel || '',
  orderExtras: (ORDER_OPTIONS[p.title] || {}).extras || [],
  rushLarge: RUSH_LARGE_ITEMS.includes(p.title),
}));

export const fallback = {
  settings: {
    businessName: "Sam's Sweets & Treats",
    email: 'orders@samsweetsandtreats.com',
    phone: '205-719-6670',
    facebookUrl: 'https://www.facebook.com/samsweetstreats',
    instagramUrl: 'https://www.instagram.com/samsweetstreats/',
    orderFormUrl: 'https://form.jotform.com/201154754968160',
    priceListNote:
      'Note: Additional fees apply for decor on desserts.\n(Ex. toppers, fondant, accessories, etc.)',
    copyrightStartYear: 2015,
    orderButtonLabel: 'Order Now',
    navMenuLabel: 'Menu',
    navGalleryLabel: 'Gallery',
    navMeetLabel: 'Meet Sam',
    seoDescription: 'Custom cakes, cupcakes, cookies and desserts, baked fresh to order. Serving middle Georgia and surrounding areas.',
    notFoundHeading: 'Oops, that page got eaten',
    notFoundText: 'We could not find the page you were looking for. It may have moved, or the link might be mistyped.',
    notFoundButton: 'Back to home',
    navFaqLabel: 'FAQ',
    navContactLabel: 'Contact',
    announcementEnabled: false,
    announcementText: '',
    announcementLinkText: '',
    announcementLinkUrl: '',
    announcementTone: 'celebrate',
    specialsBarText: "This month's specials are here. See what's new",
    specialsDialogTitle: "This Month's Specials",
    quoteLinkText: 'Request a quote',
    scheduleLinkText: 'Schedule now',
    footerTagline:
      'A taste of happiness. Cakes, cupcakes, cookies and more, baked fresh for your celebration.',
    footerExploreHeading: 'Explore',
    footerContactHeading: 'Contact',
    creditLead: 'Built by',
    creditName: 'Strategically Speaking',
    creditUrl: 'https://www.strategically-speaking.com',
  },
  menuText: {
    pageHeading: 'Menu',
    sweetHeading: 'Sweets',
    treatHeading: 'Treats',
    specialtyHeading: 'Specialty',
    flavorsHeading: 'Flavors',
    flavorsNote: '',
    sizesHeading: 'Sizes & pricing',
    noteHeading: 'Good to know',
  },
  galleryText: {
    photosPerPage: 48,
    heading: 'Gallery',
    intro: 'Cakes, cookies and treats made for celebrations big and small.',
    orderTileHeading: 'See something you love?',
    orderTileButton: 'Start an order',
    instagramTileText: 'More on Instagram',
  },
  faq: {
    heading: 'FAQ',
    intro: 'Quick answers to the things people ask most.',
    items: [
      { question: 'How do I place an order?', answer: 'Fill out the order form with your date, flavors and design ideas. We review it and send you a quote.' },
      { question: 'How long until I get a quote?', answer: 'We review your order and send a final quote within 48 hours.' },
      { question: 'Where do you serve?', answer: 'We serve middle Georgia and the surrounding areas.' },
      { question: 'What flavors can I choose from?', answer: 'Every flavor is listed on the Menu page, along with sizes and pricing for each dessert.' },
      { question: 'Can my treats be packaged individually?', answer: 'Yes. We offer special packaging for cupcakes, cookies and pretzel rods. Mention it during your consultation. Additional charges apply.' },
      { question: 'Do you offer cake tastings?', answer: 'Yes. Request a tasting from the Menu page and we will schedule a time with you.' },
    ],
    ctaHeading: 'Still have a question?',
    ctaBody: 'Reach out and we will be happy to help.',
    ctaButton: 'Contact us',
  },
  contact: {
    heading: 'Contact',
    intro: 'Questions, custom ideas or a quote? Reach out whichever way is easiest.',
    phoneLabel: 'Call',
    emailLabel: 'Email',
    socialLabel: 'Follow along',
    socialHeading: 'Facebook & Instagram',
    orderCardHeading: 'Ready to order?',
    orderCardBody:
      "Send us the details and we'll review your order and get back to you within 48 hours.",
    orderCardButton: 'Start an order',
    menuLinkLead: 'Just browsing?',
    menuLinkText: 'See the menu',
  },
  orderPage: { heading: 'Order Now', intro: '', formText: orderFormDefaults, quantityOptions: QUANTITY_OPTIONS, deliveryZones: DELIVERY_ZONES, tableSetupFee: TABLE_SETUP_FEE, weekdayStartHour: WEEKDAY_START_HOUR, weekdayEndHour: WEEKDAY_END_HOUR, weekendStartHour: WEEKEND_START_HOUR, weekendEndHour: WEEKEND_END_HOUR, standardLeadDays: STANDARD_LEAD_BUSINESS_DAYS, rushMinDays: RUSH_MIN_DAYS, rushFee: RUSH_FEE, rushFeeLarge: RUSH_FEE_LARGE },
  menu,
  gallery: images,
  home: {
    heroSlides: [
      {
        heading: 'Welcome to SS&T',
        buttonText: 'See Our Menu',
        buttonLink: 'full-menu',
        imageUrl: asset('hero_menu2.png'),
      },
      {
        heading: 'Meet Sam',
        buttonText: 'Learn Her Story',
        buttonLink: 'meet-sam',
        imageUrl: asset('hero_about3.png'),
      },
      {
        heading: 'We ❤️ Desserts',
        buttonText: 'Browse Gallery',
        buttonLink: 'gallery',
        imageUrl: asset('hero_gallery2.png'),
      },
    ],
    ctaBlocks: cta.map((c) => ({
      heading: c.title,
      message: c.message,
      linkText: c.byLine,
      linkTarget: c.byline_link ? c.byline_link.replace(/^\//, '') : '',
      imageUrl: c.image ? asset(c.image) : '',
      imageAlt: c.alt,
    })),
    testimonialsHeading: 'Kind words',
    heroHeading: 'Sam’s Sweets & Treats',
    heroTagline: 'A Taste of Happiness: cakes, cupcakes and treats made to order.',
    featuredHeading: 'Fan favorites',
    instagramHeading: 'Follow along',
    instagramText: 'See what is fresh out of the kitchen.',
    instagramButtonText: 'Follow on Instagram',
    instagramPosts: [],
    howItWorksHeading: 'How ordering works',
    howItWorksSteps: [
      { title: 'Tell us what you want', text: 'Fill out the order form with your date, flavors and design ideas.' },
      { title: 'Get your quote', text: 'We review your order and send a final quote within 48 hours.' },
      { title: 'Enjoy', text: 'Your fresh-baked treats are ready for the big day.' },
    ],
    testimonials: [
      {
        headline: 'Super Talented',
        quote:
          'The Lemon squares are to die for. This young lady is super talented!!!!',
        author: 'Lakiskus',
      },
      {
        headline: '😍 🍌 🧁 😍',
        quote:
          'If you like banana pudding, you’ll love her banana pudding cupcakes.',
        author: 'R. Campbell',
      },
      {
        headline: 'Best cupcakes...',
        quote:
          'Sam’s S&T has some of the best cupcakes that I have ever tasted.',
        author: 'Mom',
      },
    ],
  },
  meetSam: {
    heading: 'Meet Sam',
    photoUrl: asset('about.jpg'),
    photoFocus: '42% 44%',
    photoFadePercent: 10,
    photoOpacityPercent: 65,
    photoVerticalPercent: 80,
    photoWidthPercent: 45,
    primaryButtonText: 'Order something sweet',
    secondaryButtonText: 'See the menu',
    intro:
      'Always intrigued by desserts and the details of a cake, I have had the dream of baking and designing cakes; a dream I have only share with a selected few. But, how can one go into a baking business not baking on a normal basis and have never touched fondant? Invest in classes!!!',
    body:
      'Taking Wilton classes at JoAnn Craft Store is where the fun began. My biggest test was baking my niece’s birthday cake in 2016 (Monster High Cake). The cake tasted as good as it looked and at that moment, I knew this is what I was called to do.\n\nEven with working a full time job, I learned how to balance the two (banking and baking) and still get the job done. In November 2017, I took the Cottage Food Course in order to bake from home and received my certificate in December 2017. With the help and support of friends and family, I have committed myself to building my brand: A brand of bringing a smile and happiness to everyone who loves desserts.\n\nSo, welcome to Sam’s Sweets & Treats, where we bring you “A Taste of Happiness”.',
  },
  thankYou: {
    heading: 'Thank You',
    homeButtonText: 'Back to home',
    galleryButtonText: 'See our gallery',
    recapHeading: 'Your order request',
    contactLine: 'We will contact you at',
    body:
      "We appreciate you choosing Sam's Sweets and Treats!\n\nWe will review your order information and contact you within 48 hrs. to provide a final quote and confirm your information (if required).\n\nHave a great day!\n\n😍🍰🎂🍪😍\n\nYour Friendly Neighborhood Baker,\nSam",
  },
  specials: [],
};
