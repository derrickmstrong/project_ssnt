import {defineField, defineType} from 'sanity'
import {ImageIcon} from '@sanity/icons/Image'

export const heroSlide = defineType({
  name: 'heroSlide',
  title: 'Hero Slide',
  type: 'object',
  icon: ImageIcon,
  fields: [
    defineField({name: 'heading', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'buttonText', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'buttonLink',
      title: 'Button Goes To',
      type: 'string',
      options: {
        list: [
          {title: 'Full Menu', value: 'full-menu'},
          {title: 'Meet Sam', value: 'meet-sam'},
          {title: 'Gallery', value: 'gallery'},
          {title: 'Order Now', value: 'order'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'image',
      type: 'image',
      description: 'Wide banner image. Large images work best.',
      options: {hotspot: true},
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {select: {title: 'heading', subtitle: 'buttonText', media: 'image'}},
})
