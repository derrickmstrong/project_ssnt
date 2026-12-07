import {defineArrayMember, defineField, defineType} from 'sanity'
import {ThListIcon} from '@sanity/icons/ThList'

export const menu = defineType({
  name: 'menu',
  title: 'Full Menu & Price List',
  type: 'document',
  icon: ThListIcon,
  fields: [
    defineField({
      name: 'items',
      type: 'array',
      description:
        'Everything on the Full Menu and Price List. Drag to reorder. Prices here update both pages.',
      of: [defineArrayMember({type: 'menuItem'})],
    }),
  ],
  preview: {prepare: () => ({title: 'Full Menu & Price List'})},
})
