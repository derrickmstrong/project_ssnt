import {defineField, defineType} from 'sanity'
import {HeartIcon} from '@sanity/icons/Heart'

export const thankYouPage = defineType({
  name: 'thankYouPage',
  title: 'Thank You Page',
  type: 'document',
  icon: HeartIcon,
  fields: [
    defineField({name: 'heading', type: 'string', initialValue: 'Thank You'}),
    defineField({
      name: 'body',
      type: 'text',
      rows: 10,
      description: 'Shown after someone submits an order. Leave a blank line between paragraphs.',
    }),
    defineField({name: 'homeButtonText', title: 'First button text', type: 'string', initialValue: 'Back to home'}),
    defineField({name: 'galleryButtonText', title: 'Second button text', type: 'string', initialValue: 'See our gallery'}),
  ],
  preview: {prepare: () => ({title: 'Thank You Page'})},
})
