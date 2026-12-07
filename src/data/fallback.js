// Fallback content, used only when Sanity can't be reached (offline, API outage, etc.).
// The live site reads from Sanity first. See ./ContentContext.js.
import { products } from './products';
import { cta } from './cta';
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
  },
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
      imageUrl: asset(c.image),
      imageAlt: c.alt,
    })),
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
    bio:
      'Always intrigued by desserts and the details of a cake, I have had the dream of baking and designing cakes; a dream I have only share with a selected few. But, how can one go into a baking business not baking on a normal basis and have never touched fondant? Invest in classes!!! Taking Wilton classes at JoAnn Craft Store is where the fun began. My biggest test was baking my niece’s birthday cake in 2016 (Monster High Cake). The cake tasted as good as it looked and at that moment, I knew this is what I was called to do. Even with working a full time job, I learned how to balance the two (banking and baking) and still get the job done. In November 2017, I took the Cottage Food Course in order to bake from home and received my certificate in December 2017. With the help and support of friends and family, I have committed myself to building my brand: A brand of bringing a smile and happiness to everyone who loves desserts. So, welcome to Sam’s Sweets & Treats, where we bring you “A Taste of Happiness”.',
  },
  thankYou: {
    heading: 'Thank You',
    body:
      "We appreciate you choosing Sam's Sweets and Treats!\n\nWe will review your order information and contact you within 48 hrs. to provide a final quote and confirm your information (if required).\n\nHave a great day!\n\n😍🍰🎂🍪😍\n\nYour Friendly Neighborhood Baker,\nSam",
  },
  specials: [],
};
