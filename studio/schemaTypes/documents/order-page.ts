import {defineField, defineType} from 'sanity'
import {BasketIcon} from '@sanity/icons/Basket'

export const orderPage = defineType({
  name: 'orderPage',
  title: 'Order Page',
  type: 'document',
  icon: BasketIcon,
  fields: [
    defineField({name: 'heading', type: 'string', initialValue: 'Order Now'}),
    defineField({
      name: 'intro',
      type: 'text',
      rows: 3,
      description: 'Optional text shown above the order form.',
    }),
  ],
  preview: {prepare: () => ({title: 'Order Page'})},
})
