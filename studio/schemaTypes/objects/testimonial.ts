import {defineField, defineType} from 'sanity'
import {CommentIcon} from '@sanity/icons/Comment'

export const testimonial = defineType({
  name: 'testimonial',
  type: 'object',
  icon: CommentIcon,
  fields: [
    defineField({
      name: 'headline',
      type: 'string',
      description: 'Short title or emoji line, like "Super Talented".',
    }),
    defineField({name: 'quote', type: 'text', rows: 3, validation: (rule) => rule.required()}),
    defineField({name: 'author', type: 'string'}),
  ],
  preview: {select: {title: 'headline', subtitle: 'quote'}},
})
