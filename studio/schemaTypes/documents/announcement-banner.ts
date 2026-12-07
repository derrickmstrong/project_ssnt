import {defineField, defineType} from 'sanity'
import {BellIcon} from '@sanity/icons/Bell'

// The banner across the top of every page. It used to live inside Site Settings (the
// old fields are still there, hidden). Once this document is published, the website
// uses it instead of those old fields.
export const announcementBanner = defineType({
  name: 'announcementBanner',
  title: 'Announcement banner',
  type: 'document',
  icon: BellIcon,
  fields: [
    defineField({
      name: 'enabled',
      title: 'Show the banner on the website',
      type: 'boolean',
      description: 'Turn on to show the banner across the top of every page. Turn off to hide it. Click Publish after changing it.',
      initialValue: false,
    }),
    defineField({
      name: 'text',
      title: 'Message',
      type: 'string',
      description: 'Specials, closings, delays. Example: "Closed Nov 27-29 for Thanksgiving. Order by Nov 20!"',
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: 'tone',
      title: 'Color',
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
      name: 'linkText',
      title: 'Link text (optional)',
      type: 'string',
      description: 'Example: "See the specials"',
    }),
    defineField({
      name: 'linkUrl',
      title: 'Link address (optional)',
      type: 'string',
      description: 'A page like /order, /full-menu or /gallery, or a full web address.',
    }),
  ],
  preview: {
    select: {enabled: 'enabled', text: 'text'},
    prepare: ({enabled, text}) => ({title: 'Announcement banner', subtitle: `${enabled ? 'ON' : 'OFF'}${text ? ` · ${text}` : ''}`}),
  },
})
