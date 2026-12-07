import {defineArrayMember, defineField, defineType} from 'sanity'
import {BasketIcon} from '@sanity/icons/Basket'

// Customer order requests. Every order's _id starts with "order." (set by the server
// function). The dot makes it private: the public website cannot read it even though the
// dataset is public, so customers' names, phones and addresses stay in the Studio.
export const order = defineType({
  name: 'order',
  title: 'Order request',
  type: 'document',
  icon: BasketIcon,
  liveEdit: true,
  fields: [
    defineField({
      name: 'status',
      type: 'string',
      description: 'Move an order along as you work on it.',
      options: {
        list: [
          {title: 'New', value: 'new'},
          {title: 'Confirmed', value: 'confirmed'},
          {title: 'Done', value: 'done'},
          {title: 'Cancelled', value: 'cancelled'},
        ],
        layout: 'radio',
      },
      initialValue: 'new',
    }),
    defineField({name: 'internalNotes', title: 'Your notes (private)', type: 'text', rows: 3}),
    defineField({name: 'submittedAt', type: 'datetime', readOnly: true}),
    defineField({name: 'firstName', type: 'string', readOnly: true}),
    defineField({name: 'lastName', type: 'string', readOnly: true}),
    defineField({name: 'phone', type: 'string', readOnly: true}),
    defineField({name: 'email', type: 'string', readOnly: true}),
    defineField({name: 'date', title: 'Date needed', type: 'string', readOnly: true}),
    defineField({name: 'time', title: 'Preferred time', type: 'string', readOnly: true}),
    defineField({name: 'fulfillment', type: 'string', readOnly: true}),
    defineField({name: 'deliveryArea', type: 'string', readOnly: true}),
    defineField({name: 'tableSetup', title: 'Table setup requested', type: 'boolean', readOnly: true}),
    defineField({name: 'street', type: 'string', readOnly: true}),
    defineField({name: 'street2', type: 'string', readOnly: true}),
    defineField({name: 'city', type: 'string', readOnly: true}),
    defineField({name: 'state', type: 'string', readOnly: true}),
    defineField({name: 'zip', type: 'string', readOnly: true}),
    defineField({
      name: 'items',
      type: 'array',
      readOnly: true,
      of: [
        defineArrayMember({
          type: 'object',
          name: 'orderLine',
          fields: [
            defineField({name: 'item', type: 'string'}),
            defineField({name: 'quantity', type: 'string'}),
            defineField({name: 'size', type: 'string'}),
            defineField({name: 'flavor', type: 'string'}),
            defineField({
              name: 'extras',
              type: 'array',
              of: [
                defineArrayMember({
                  type: 'object',
                  name: 'orderExtra',
                  fields: [defineField({name: 'label', type: 'string'}), defineField({name: 'value', type: 'string'})],
                  preview: {select: {title: 'label', subtitle: 'value'}},
                }),
              ],
            }),
            defineField({name: 'design', title: 'Design ideas', type: 'text', rows: 2}),
          ],
          preview: {select: {title: 'item', subtitle: 'flavor'}},
        }),
      ],
    }),
    defineField({name: 'estimateLines', title: 'Estimate shown to the customer', type: 'array', of: [defineArrayMember({type: 'string'})], readOnly: true}),
    defineField({name: 'estimateTotal', type: 'string', readOnly: true}),
    defineField({name: 'couponCode', title: 'Coupon code used', type: 'string', readOnly: true}),
    defineField({name: 'allergies', type: 'text', rows: 2, readOnly: true}),
    defineField({name: 'notes', title: 'Special instructions', type: 'text', rows: 4, readOnly: true}),
  ],
  orderings: [{title: 'Newest first', name: 'newest', by: [{field: 'submittedAt', direction: 'desc'}]}],
  preview: {
    select: {first: 'firstName', last: 'lastName', date: 'date', status: 'status'},
    prepare: ({first, last, date, status}) => ({
      title: `${first || ''} ${last || ''}`.trim() || 'Order request',
      subtitle: `${(status || 'new').toUpperCase()}${date ? ` · needed ${date}` : ''}`,
    }),
  },
})
