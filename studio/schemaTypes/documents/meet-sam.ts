import {defineField, defineType} from 'sanity'
import {UserIcon} from '@sanity/icons/User'

export const meetSam = defineType({
  name: 'meetSam',
  title: 'Meet Sam',
  type: 'document',
  icon: UserIcon,
  fields: [
    defineField({name: 'heading', type: 'string', initialValue: 'Meet Sam'}),
    defineField({name: 'photo', type: 'image', options: {hotspot: true}}),
    defineField({
      name: 'bio',
      type: 'text',
      rows: 14,
      description: 'Leave a blank line between paragraphs.',
    }),
  ],
  preview: {prepare: () => ({title: 'Meet Sam'})},
})
