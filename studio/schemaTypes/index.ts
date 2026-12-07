import {siteSettings} from './documents/site-settings'
import {homePage} from './documents/home-page'
import {meetSam} from './documents/meet-sam'
import {galleryPage} from './documents/gallery-page'
import {menu} from './documents/menu'
import {priceList} from './documents/price-list'
import {faqPage} from './documents/faq-page'
import {order} from './documents/order'
import {thankYouPage} from './documents/thank-you-page'
import {contactPage} from './documents/contact-page'
import {orderPage} from './documents/order-page'
import {instagramConnection} from './documents/instagram-connection'
import {announcementBanner} from './documents/announcement-banner'
import {couponList} from './documents/coupon-list'
import {special} from './documents/special'
import {flavor} from './documents/flavor'
import {menuItem} from './objects/menu-item'
import {heroSlide} from './objects/hero-slide'
import {ctaBlock} from './objects/cta-block'
import {testimonial} from './objects/testimonial'
import {galleryImage} from './objects/gallery-image'

export const singletonTypes = [
  'siteSettings',
  'homePage',
  'menu',
  'priceList',
  'faqPage',
  'galleryPage',
  'meetSam',
  'contactPage',
  'orderPage',
  'thankYouPage',
  'instagramConnection',
  'couponList',
  'announcementBanner',
]

export const schemaTypes = [
  // documents
  siteSettings,
  homePage,
  menu,
  priceList,
  faqPage,
  galleryPage,
  meetSam,
  contactPage,
  orderPage,
  thankYouPage,
  instagramConnection,
  couponList,
  announcementBanner,
  special,
  flavor,
  order,
  // objects
  menuItem,
  heroSlide,
  ctaBlock,
  testimonial,
  galleryImage,
]
