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
    defineField({name: 'recapHeading', title: 'Order recap heading', type: 'string', initialValue: 'Your order request', description: 'Heading above the summary of what the customer just sent.'}),
    defineField({name: 'contactLine', title: 'Order recap: contact line', type: 'string', initialValue: 'We will contact you at', description: 'Followed by the email address they entered.'}),
    defineField({name: 'homeButtonText', title: 'First button text', type: 'string', initialValue: 'Back to home'}),
    defineField({name: 'galleryButtonText', title: 'Second button text', type: 'string', initialValue: 'See our gallery'}),
  ],
  preview: {prepare: () => ({title: 'Thank You Page'})},
})
