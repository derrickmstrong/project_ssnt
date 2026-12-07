import {defineField, defineType} from 'sanity'
import {BlockContentIcon} from '@sanity/icons/BlockContent'

export const ctaBlock = defineType({
  name: 'ctaBlock',
  title: 'Home Page Section',
  type: 'object',
  icon: BlockContentIcon,
  fields: [
    defineField({name: 'heading', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'message', type: 'text', rows: 6}),
    defineField({
      name: 'linkText',
      type: 'string',
      description: 'Optional link shown under the heading, like "Order Now".',
    }),
    defineField({
      name: 'linkTarget',
      title: 'Link Goes To',
      type: 'string',
      options: {
        list: [
          {title: 'Order Now', value: 'order'},
          {title: 'Full Menu', value: 'full-menu'},
          {title: 'Gallery', value: 'gallery'},
          {title: 'Meet Sam', value: 'meet-sam'},
        ],
      },
      hidden: ({parent}) => !parent?.linkText,
    }),
    defineField({name: 'image', type: 'image', options: {hotspot: true}}),
    defineField({
      name: 'imageAlt',
      title: 'Image Description',
      type: 'string',
      description: 'Describe the picture for people using screen readers.',
    }),
  ],
  preview: {select: {title: 'heading', media: 'image'}},
})
