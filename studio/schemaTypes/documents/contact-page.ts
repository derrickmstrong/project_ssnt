import {defineField, defineType} from 'sanity'
import {EnvelopeIcon} from '@sanity/icons/Envelope'

export const contactPage = defineType({
  name: 'contactPage',
  title: 'Contact Page',
  type: 'document',
  icon: EnvelopeIcon,
  fields: [
    defineField({name: 'heading', type: 'string', initialValue: 'Contact'}),
    defineField({
      name: 'intro',
      type: 'text',
      rows: 2,
      initialValue: 'Questions, custom ideas or a quote? Reach out whichever way is easiest.',
    }),
    defineField({name: 'phoneLabel', type: 'string', initialValue: 'Call'}),
    defineField({name: 'emailLabel', type: 'string', initialValue: 'Email'}),
    defineField({name: 'socialLabel', type: 'string', initialValue: 'Follow along'}),
    defineField({name: 'socialHeading', type: 'string', initialValue: 'Facebook & Instagram'}),
    defineField({
      name: 'orderCardHeading',
      title: 'Pink card: heading',
      type: 'string',
      initialValue: 'Ready to order?',
    }),
    defineField({
      name: 'orderCardBody',
      title: 'Pink card: text',
      type: 'text',
      rows: 3,
      initialValue:
        "Send us the details and we'll review your order and get back to you within 48 hours.",
    }),
    defineField({
      name: 'orderCardButton',
      title: 'Pink card: button text',
      type: 'string',
      initialValue: 'Start an order',
    }),
    defineField({
      name: 'menuLinkText',
      title: 'Pink card: "just browsing" link text',
      type: 'string',
      initialValue: 'See the menu',
    }),
    defineField({
      name: 'menuLinkLead',
      title: 'Pink card: text before that link',
      type: 'string',
      initialValue: 'Just browsing?',
    }),
  ],
  preview: {prepare: () => ({title: 'Contact Page'})},
})
