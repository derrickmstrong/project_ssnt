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
      name: 'announcementEnabled', hidden: true, // moved to its own item: Announcement banner

      title: 'Show the announcement banner',
      type: 'boolean',
      description: 'Turn on to show a banner across the top of every page (specials, closings, delays). Turn off to hide it.',
      initialValue: false,
    }),
    defineField({
      name: 'announcementText', hidden: true, // moved to its own item: Announcement banner

      title: 'Announcement',
      type: 'string',
      description: 'Example: "Closed Nov 27-29 for Thanksgiving. Order by Nov 20!"',
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: 'announcementTone', hidden: true, // moved to its own item: Announcement banner

      title: 'Style',
      type: 'string',
      options: {
        list: [
          {title: 'Celebrate (pink)', value: 'celebrate'},
          {title: 'Notice (blue)', value: 'notice'},
          {title: 'Closed / important (dark)', value: 'closed'},
        ],
        layout: 'radio',
      },
      initialValue: 'celebrate',
    }),
    defineField({
      name: 'announcementLinkText', hidden: true, // moved to its own item: Announcement banner

      title: 'Link text (optional)',
      type: 'string',
      description: 'Example: "See the specials"',
    }),
    defineField({
      name: 'announcementLinkUrl', hidden: true, // moved to its own item: Announcement banner

      title: 'Link address (optional)',
      type: 'string',
      description: 'A page like /order, /full-menu or /gallery, or a full web address.',
    }),
    defineField({
      name: 'priceListNote', group: 'details',
      title: 'Menu page note',
      type: 'text',
      rows: 2,
      description: 'Shown in its own section at the bottom of the Menu page.',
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
    defineField({
      name: 'seoDescription',
      title: 'Search & sharing description',
      type: 'text',
      rows: 3,
      group: 'details',
      description: 'One or two sentences shown in Google results and when the site is shared on social media. About 150 characters is ideal.',
    }),
    defineField({name: 'notFoundHeading', title: '"Page not found" heading', type: 'string', group: 'wording', initialValue: 'Oops, that page got eaten'}),
    defineField({name: 'notFoundText', title: '"Page not found" text', type: 'text', rows: 2, group: 'wording', initialValue: 'We could not find the page you were looking for. It may have moved, or the link might be mistyped.'}),
    defineField({name: 'notFoundButton', title: '"Page not found" button', type: 'string', group: 'wording', initialValue: 'Back to home'}),
    defineField({name: 'navMenuLabel', title: 'Menu link', type: 'string', group: 'wording', initialValue: 'Menu'}),
    defineField({name: 'navGalleryLabel', title: 'Gallery link', type: 'string', group: 'wording', initialValue: 'Gallery'}),
    defineField({name: 'navMeetLabel', title: 'Meet Sam link', type: 'string', group: 'wording', initialValue: 'Meet Sam'}),
    defineField({name: 'navFaqLabel', title: 'FAQ link', type: 'string', group: 'wording', initialValue: 'FAQ'}),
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
    defineField({name: 'creditLead', title: 'Footer credit: lead-in', type: 'string', group: 'wording', initialValue: 'Built by', description: 'Leave the lead-in and name empty to hide the credit.'}),
    defineField({name: 'creditName', title: 'Footer credit: name', type: 'string', group: 'wording', initialValue: 'Strategically Speaking'}),
    defineField({name: 'creditUrl', title: 'Footer credit: link', type: 'url', group: 'wording', initialValue: 'https://www.strategically-speaking.com'}),
    defineField({name: 'footerContactHeading', title: 'Footer: contact heading', type: 'string', group: 'wording', initialValue: 'Contact'}),
  ],
  preview: {prepare: () => ({title: 'Site Settings'})},
})
