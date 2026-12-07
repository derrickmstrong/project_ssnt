import type {StructureResolver} from 'sanity/structure'
import {BasketIcon} from '@sanity/icons/Basket'
import {BellIcon} from '@sanity/icons/Bell'
import {CogIcon} from '@sanity/icons/Cog'
import {EnvelopeIcon} from '@sanity/icons/Envelope'
import {FolderIcon} from '@sanity/icons/Folder'
import {HeartIcon} from '@sanity/icons/Heart'
import {HelpCircleIcon} from '@sanity/icons/HelpCircle'
import {HomeIcon} from '@sanity/icons/Home'
import {ImagesIcon} from '@sanity/icons/Images'
import {LockIcon} from '@sanity/icons/Lock'
import {StarIcon} from '@sanity/icons/Star'
import {TagIcon} from '@sanity/icons/Tag'
import {ThListIcon} from '@sanity/icons/ThList'
import {UserIcon} from '@sanity/icons/User'
import {HowItWorks} from './components/HowItWorks'

// The list items have fixed ids so the "How to use" page can link straight to them
// (see components/HowItWorks.tsx: path /structure/<id>).
const singleton = (S: Parameters<StructureResolver>[0], type: string, title: string, icon: any, documentId = type) =>
  S.listItem()
    .id(type)
    .title(title)
    .icon(icon)
    .child(S.document().schemaType(type).documentId(documentId).title(title))

// What the owner does most often comes first. Everything else is grouped by page.
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Sam\'s Sweets')
    .items([
      S.listItem()
        .id('howItWorks')
        .title('Start here: how to use this')
        .icon(HelpCircleIcon)
        .child(S.component(HowItWorks).id('howItWorks').title('How to use this')),
      S.divider(),

      // --- Everyday jobs ---
      singleton(S, 'announcementBanner', 'Announcement banner', BellIcon, 'announcement'),
      S.listItem()
        .id('specials')
        .title('Monthly specials')
        .icon(StarIcon)
        .child(S.documentTypeList('special').title('Monthly specials')),
      singleton(S, 'priceList', 'Prices', TagIcon),
      S.listItem()
        .id('flavors')
        .title('Flavors')
        .icon(TagIcon)
        .child(S.documentTypeList('flavor').title('Flavors')),
      S.listItem()
        .id('orders')
        .title('Orders (private)')
        .icon(BasketIcon)
        .child(
          S.list()
            .title('Orders')
            .items([
              ...[
                ['New orders', 'new'],
                ['Confirmed', 'confirmed'],
                ['Done', 'done'],
                ['Cancelled', 'cancelled'],
              ].map(([title, status]) =>
                S.listItem()
                  .title(title)
                  .icon(BasketIcon)
                  .child(
                    S.documentList()
                      .title(title)
                      .filter('_type == "order" && coalesce(status, "new") == $status')
                      .params({status})
                      .defaultOrdering([{field: 'submittedAt', direction: 'desc'}]),
                  ),
              ),
              S.divider(),
              S.listItem()
                .title('All orders')
                .icon(BasketIcon)
                .child(
                  S.documentList()
                    .title('All orders')
                    .filter('_type == "order"')
                    .defaultOrdering([{field: 'submittedAt', direction: 'desc'}]),
                ),
            ]),
        ),
      // Private document (dotted ID): see coupon-list.ts
      S.listItem()
        .id('couponList')
        .title('Coupons (private)')
        .icon(TagIcon)
        .child(S.document().schemaType('couponList').documentId('coupons.list').title('Coupons')),
      S.divider(),

      // --- Website pages ---
      S.listItem()
        .id('pages')
        .title('Website pages')
        .icon(FolderIcon)
        .child(
          S.list()
            .title('Website pages')
            .items([
              singleton(S, 'homePage', 'Home page', HomeIcon),
              singleton(S, 'menu', 'Menu (items, flavors, photos)', ThListIcon),
              singleton(S, 'galleryPage', 'Gallery', ImagesIcon),
              singleton(S, 'meetSam', 'Meet Sam', UserIcon),
              singleton(S, 'faqPage', 'FAQ', HelpCircleIcon),
              singleton(S, 'contactPage', 'Contact', EnvelopeIcon),
              singleton(S, 'orderPage', 'Order page (form, fees, hours)', BasketIcon),
              singleton(S, 'thankYouPage', 'Thank-you page', HeartIcon),
            ]),
        ),

      // --- Set once and forget ---
      S.listItem()
        .id('settings')
        .title('Settings & extras')
        .icon(CogIcon)
        .child(
          S.list()
            .title('Settings & extras')
            .items([
              singleton(S, 'siteSettings', 'Business info & site-wide wording', CogIcon),
              // Private document (dotted ID): see instagram-connection.ts
              S.listItem()
                .title('Instagram connection (private)')
                .icon(LockIcon)
                .child(
                  S.document()
                    .schemaType('instagramConnection')
                    .documentId('ig.connection')
                    .title('Instagram connection'),
                ),
            ]),
        ),
    ])
