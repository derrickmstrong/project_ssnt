import {defineArrayMember, defineField, defineType} from 'sanity'
import {HelpCircleIcon} from '@sanity/icons/HelpCircle'

export const faqPage = defineType({
  name: 'faqPage',
  title: 'FAQ Page',
  type: 'document',
  icon: HelpCircleIcon,
  fields: [
    defineField({name: 'heading', type: 'string', initialValue: 'FAQ'}),
    defineField({name: 'intro', type: 'text', rows: 2, description: 'Optional text under the title.'}),
    defineField({
      name: 'items',
      title: 'Questions',
      type: 'array',
      description: 'Drag to reorder. Each question opens to show its answer.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'faq',
          fields: [
            defineField({name: 'question', type: 'string', validation: (rule) => rule.required()}),
            defineField({name: 'answer', type: 'text', rows: 4, validation: (rule) => rule.required()}),
          ],
          preview: {select: {title: 'question', subtitle: 'answer'}},
        }),
      ],
    }),
    defineField({name: 'ctaHeading', title: 'Bottom card heading', type: 'string', initialValue: 'Still have a question?'}),
    defineField({name: 'ctaBody', title: 'Bottom card text', type: 'text', rows: 2}),
    defineField({name: 'ctaButton', title: 'Bottom card button', type: 'string', initialValue: 'Contact us'}),
  ],
  preview: {prepare: () => ({title: 'FAQ Page'})},
})
