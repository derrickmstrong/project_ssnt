import {defineField, defineType} from 'sanity'
import {CogIcon} from '@sanity/icons/Cog'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  icon: CogIcon,
  groups: [
    {name: 'details', title: 'Business & contact', default: true},
    {name: 'wording', title: 'Site-wide wording'},
  ],
  fields: [
    defineField({
      name: 'businessName', group: 'details',
      type: 'string',
      initialValue: "Sam's Sweets & Treats",
    }),
    defineField({name: 'email', group: 'details', type: 'string', validation: (rule) => rule.email()}),
    defineField({name: 'phone', group: 'details', type: 'string', description: 'Example: 205-719-6670'}),
    defineField({name: 'facebookUrl', group: 'details', title: 'Facebook Page URL', type: 'url'}),
    defineField({name: 'instagramUrl', group: 'details', title: 'Instagram Page URL', type: 'url'}),
    defineField({
      name: 'orderFormUrl', group: 'details',
      title: 'Order Form URL (Jotform)',
      type: 'url',
      description: 'The form shown on the Order Now page.',
    }),
    defineField({
      name: 'priceListNote', group: 'details',
      title: 'Menu page note',
      type: 'text',
      rows: 2,
      description: 'Shown in the note box at the top of the Menu page.',
    }),
    defineField({
      name: 'copyrightStartYear', group: 'details',
      type: 'number',
      description: 'The footer shows "© [this year] – [current year]".',
      initialValue: 2015,
    }),
    defineField({
      name: 'orderButtonLabel',
      title: 'Order button text',
      type: 'string',
      group: 'wording',
      initialValue: 'Order Now',
      description: 'Used on every "Order Now" button across the site.',
    }),
    defineField({name: 'navMenuLabel', title: 'Menu link', type: 'string', group: 'wording', initialValue: 'Menu'}),
    defineField({name: 'navGalleryLabel', title: 'Gallery link', type: 'string', group: 'wording', initialValue: 'Gallery'}),
    defineField({name: 'navMeetLabel', title: 'Meet Sam link', type: 'string', group: 'wording', initialValue: 'Meet Sam'}),
    defineField({name: 'navContactLabel', title: 'Contact link', type: 'string', group: 'wording', initialValue: 'Contact'}),
    defineField({
      name: 'specialsBarText',
      title: 'Specials banner text',
      type: 'string',
      group: 'wording',
      initialValue: "This month's specials are here. See what's new",
      description: 'The bar above the menu that appears only while a Monthly Special is active.',
    }),
    defineField({
      name: 'footerTagline',
      title: 'Footer tagline',
      type: 'text',
      rows: 2,
      group: 'wording',
      initialValue:
        'A taste of happiness. Cakes, cupcakes, cookies and more, baked fresh for your celebration.',
    }),
    defineField({
      name: 'specialsDialogTitle',
      title: 'Specials popup title',
      type: 'string',
      group: 'wording',
      initialValue: "This Month's Specials",
    }),
    defineField({name: 'quoteLinkText', title: 'Menu link: ask for a quote', type: 'string', group: 'wording', initialValue: 'Request a quote'}),
    defineField({name: 'scheduleLinkText', title: 'Menu link: schedule', type: 'string', group: 'wording', initialValue: 'Schedule now'}),
    defineField({name: 'footerExploreHeading', title: 'Footer: links heading', type: 'string', group: 'wording', initialValue: 'Explore'}),
    defineField({name: 'footerContactHeading', title: 'Footer: contact heading', type: 'string', group: 'wording', initialValue: 'Contact'}),
  ],
  preview: {prepare: () => ({title: 'Site Settings'})},
})
