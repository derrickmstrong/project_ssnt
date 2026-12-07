import {defineField, defineType} from 'sanity'
import {StarIcon} from '@sanity/icons/Star'

export const special = defineType({
  name: 'special',
  title: 'Special',
  type: 'document',
  icon: StarIcon,
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      description: 'Example: "🍂 November Specials"',
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'body', type: 'text', rows: 4}),
    defineField({
      name: 'startDate',
      type: 'date',
      description: 'The special appears on the site starting this day.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'endDate',
      type: 'date',
      description: 'The special disappears after this day.',
      validation: (rule) =>
        rule.required().custom((end, context) => {
          const start = (context.document as {startDate?: string})?.startDate
          if (start && end && end < start) return 'End date must be on or after the start date'
          return true
        }),
    }),
  ],
  orderings: [
    {title: 'Start date, newest first', name: 'startDesc', by: [{field: 'startDate', direction: 'desc'}]},
  ],
  preview: {select: {title: 'title', subtitle: 'startDate'}},
})
