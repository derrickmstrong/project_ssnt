import {defineField, defineType} from 'sanity'
import {LockIcon} from '@sanity/icons/Lock'

// The "dot method": this document's _id is "ig.connection". Sanity treats IDs with a
// dot as private, so even on a public dataset the website (and anyone else) cannot read
// it. Only the site's server function, which holds a Sanity token, can. The Instagram
// token therefore never reaches visitors' browsers and no private dataset is needed.
export const instagramConnection = defineType({
  name: 'instagramConnection',
  title: 'Instagram Connection',
  type: 'document',
  icon: LockIcon,
  liveEdit: true, // saves immediately: no Draft/Publish step for a private settings doc
  fields: [
    defineField({
      name: 'enabled',
      title: 'Pull in my Instagram photos automatically',
      type: 'boolean',
      description:
        'On: the Home page shows your latest Instagram photos. Off: it uses the post links you pasted on the Home Page (or a photo grid).',
      initialValue: false,
    }),
    defineField({
      name: 'accessToken',
      title: 'Instagram access token',
      type: 'string',
      description:
        'Paste the long-lived token from Instagram (Meta developer dashboard > Instagram > "Generate token"). Private: visitors cannot see this. The site renews it automatically about once a month.',
    }),
    defineField({
      name: 'photoCount',
      title: 'How many photos',
      type: 'number',
      initialValue: 6,
      validation: (rule) => rule.min(1).max(12).integer(),
    }),
    defineField({
      name: 'tokenUpdatedAt',
      title: 'Token last renewed',
      type: 'datetime',
      readOnly: true,
    }),
  ],
  preview: {prepare: () => ({title: 'Instagram Connection'})},
})
