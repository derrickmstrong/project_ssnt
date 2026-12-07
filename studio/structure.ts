import type {StructureResolver} from 'sanity/structure'
import {CogIcon} from '@sanity/icons/Cog'
import {HomeIcon} from '@sanity/icons/Home'
import {ThListIcon} from '@sanity/icons/ThList'
import {ImagesIcon} from '@sanity/icons/Images'
import {UserIcon} from '@sanity/icons/User'
import {HeartIcon} from '@sanity/icons/Heart'
import {StarIcon} from '@sanity/icons/Star'
import {TagIcon} from '@sanity/icons/Tag'
import {HelpCircleIcon} from '@sanity/icons/HelpCircle'
import {EnvelopeIcon} from '@sanity/icons/Envelope'
import {BasketIcon} from '@sanity/icons/Basket'
import {LockIcon} from '@sanity/icons/Lock'
import {HowItWorks} from './components/HowItWorks'

const singleton = (S: Parameters<StructureResolver>[0], type: string, title: string, icon: any) =>
  S.listItem()
    .title(title)
    .icon(icon)
    .child(S.document().schemaType(type).documentId(type).title(title))

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Website Content')
    .items([
      S.listItem()
        .id('howItWorks')
        .title('How this works')
        .icon(HelpCircleIcon)
        .child(S.component(HowItWorks).id('howItWorks').title('How this works')),
      S.divider(),
      singleton(S, 'homePage', 'Home Page', HomeIcon),
      singleton(S, 'meetSam', 'Meet Sam', UserIcon),
      singleton(S, 'menu', 'Menu', ThListIcon),
      singleton(S, 'priceList', 'Prices', TagIcon),
      singleton(S, 'galleryPage', 'Gallery', ImagesIcon),
      S.listItem()
        .title('Monthly Specials')
        .icon(StarIcon)
        .child(S.documentTypeList('special').title('Monthly Specials')),
      singleton(S, 'faqPage', 'FAQ Page', HelpCircleIcon),
      singleton(S, 'contactPage', 'Contact Page', EnvelopeIcon),
      S.listItem()
        .title('Orders (private)')
        .icon(BasketIcon)
        .child(
          S.list()
            .title('Orders')
            .items([
              ['New', 'new'],
              ['Confirmed', 'confirmed'],
              ['Done', 'done'],
              ['Cancelled', 'cancelled'],
            ].map(([title, status]) =>
              S.listItem()
                .title(title)
                .child(
                  S.documentList()
                    .title(`${title} orders`)
                    .filter('_type == "order" && coalesce(status, "new") == $status')
                    .params({status})
                    .defaultOrdering([{field: 'submittedAt', direction: 'desc'}]),
                ),
            )),
        ),
      singleton(S, 'orderPage', 'Order Page', BasketIcon),
      singleton(S, 'thankYouPage', 'Thank You Page', HeartIcon),
      singleton(S, 'siteSettings', 'Site Settings & Wording', CogIcon),
      // Private document (dotted ID): see instagram-connection.ts
      S.listItem()
        .title('Instagram Connection (private)')
        .icon(LockIcon)
        .child(
          S.document()
            .schemaType('instagramConnection')
            .documentId('ig.connection')
            .title('Instagram Connection'),
        ),
      // Private document (dotted ID): see coupon-list.ts
      S.listItem()
        .title('Coupons (private)')
        .icon(TagIcon)
        .child(S.document().schemaType('couponList').documentId('coupons.list').title('Coupons')),
      S.divider(),
      S.listItem()
        .title('Flavors (for the menu)')
        .icon(TagIcon)
        .child(S.documentTypeList('flavor').title('Flavors')),
    ])
