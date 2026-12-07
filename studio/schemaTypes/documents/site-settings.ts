import {defineField, defineType} from 'sanity'
import {CogIcon} from '@sanity/icons/Cog'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  icon: CogIcon,
  fields: [
    defineField({
      name: 'businessName',
      type: 'string',
      initialValue: "Sam's Sweets & Treats",
    }),
    defineField({name: 'email', type: 'string', validation: (rule) => rule.email()}),
    defineField({name: 'phone', type: 'string', description: 'Example: 205-719-6670'}),
    defineField({name: 'facebookUrl', title: 'Facebook Page URL', type: 'url'}),
    defineField({name: 'instagramUrl', title: 'Instagram Page URL', type: 'url'}),
    defineField({
      name: 'orderFormUrl',
      title: 'Order Form URL (Jotform)',
      type: 'url',
      description: 'The form shown on the Order Now page.',
    }),
    defineField({
      name: 'priceListNote',
      title: 'Price List Note',
      type: 'text',
      rows: 2,
      description: 'Shown at the bottom of the Price List.',
    }),
    defineField({
      name: 'copyrightStartYear',
      type: 'number',
      description: 'The footer shows "© [this year] – [current year]".',
      initialValue: 2015,
    }),
  ],
  preview: {prepare: () => ({title: 'Site Settings'})},
})
