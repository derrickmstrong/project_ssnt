import {siteSettings} from './documents/site-settings'
import {homePage} from './documents/home-page'
import {meetSam} from './documents/meet-sam'
import {galleryPage} from './documents/gallery-page'
import {menu} from './documents/menu'
import {thankYouPage} from './documents/thank-you-page'
import {contactPage} from './documents/contact-page'
import {orderPage} from './documents/order-page'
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
  'galleryPage',
  'meetSam',
  'contactPage',
  'orderPage',
  'thankYouPage',
]

export const schemaTypes = [
  // documents
  siteSettings,
  homePage,
  menu,
  galleryPage,
  meetSam,
  contactPage,
  orderPage,
  thankYouPage,
  special,
  flavor,
  // objects
  menuItem,
  heroSlide,
  ctaBlock,
  testimonial,
  galleryImage,
]
