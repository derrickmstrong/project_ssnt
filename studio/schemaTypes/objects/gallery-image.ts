import {defineField, defineType} from 'sanity'
import {ImageIcon} from '@sanity/icons/Image'

export const galleryImage = defineType({
  name: 'galleryImage',
  type: 'object',
  icon: ImageIcon,
  fields: [
    defineField({
      name: 'image',
      type: 'image',
      options: {hotspot: true},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'caption',
      type: 'string',
      description: 'Optional. Shown when the photo is opened.',
    }),
  ],
  preview: {select: {title: 'caption', media: 'image'}, prepare: ({title, media}) => ({title: title || 'Photo', media})},
})
