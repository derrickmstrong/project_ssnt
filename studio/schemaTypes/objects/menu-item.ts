import {defineArrayMember, defineField, defineType} from 'sanity'
import {TagIcon} from '@sanity/icons/Tag'

export const menuItem = defineType({
  name: 'menuItem',
  title: 'Menu Item',
  type: 'object',
  icon: TagIcon,
  fieldsets: [
    {
      name: 'orderForm',
      title: 'Order form choices (optional)',
      description:
        'What customers can pick for this item in the Order form. Flavors and sizes come from the fields above and below.',
      options: {collapsible: true, collapsed: true},
    },
    {
      name: 'tiers',
      title: 'Classic vs. Specialty pricing (optional)',
      description: 'Use these for items sold in two tiers, like cupcakes and cakes.',
    },
  ],
  fields: [
    defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'category',
      type: 'string',
      description: 'Which section of the Full Menu this item appears in.',
      options: {
        list: [
          {title: 'Sweets', value: 'sweet'},
          {title: 'Treats', value: 'treat'},
          {title: 'Specialty', value: 'specialty'},
        ],
        layout: 'radio',
      },
      initialValue: 'sweet',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'snippet',
      title: 'Short Description',
      type: 'text',
      rows: 2,
      description: 'One or two sentences shown under the item name.',
    }),
    defineField({
      name: 'description',
      type: 'text',
      rows: 3,
      description: 'Longer description. Used for Specialty items.',
    }),
    defineField({
      name: 'price',
      type: 'string',
      hidden: true,
      description: 'Examples: "$20/dozen", "Starting at $85/each", "Ask for a quote".',
    }),
    defineField({
      name: 'priceAction',
      hidden: true,
      title: 'Order Button',
      type: 'string',
      description: 'What the link under the price says and does in the Price List.',
      options: {
        list: [
          {title: 'Order Now', value: 'order'},
          {title: 'Request Quote (opens email)', value: 'quote'},
          {title: 'Schedule Now (opens email)', value: 'schedule'},
        ],
        layout: 'radio',
      },
      initialValue: 'order',
    }),
    defineField({
      name: 'rushLarge',
      title: 'Higher rush fee',
      type: 'boolean',
      fieldset: 'orderForm',
      initialValue: false,
      description: 'Turn on for tier cakes and custom items. Rush orders including this item pay the higher rush fee (set on the Order Page).',
    }),
    defineField({
      name: 'orderQuantityLabel',
      title: 'Quantity is counted in',
      type: 'string',
      fieldset: 'orderForm',
      description: 'For example "Dozen", "Quantity" or "9 x 13 Tray". Shown as the label of the quantity list.',
    }),
    defineField({
      name: 'orderExtras',
      title: 'Extra choices',
      type: 'array',
      fieldset: 'orderForm',
      description: 'Extra lists for this item, such as Icing or Drizzle color.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'orderExtra',
          fields: [
            defineField({name: 'label', type: 'string', validation: (rule) => rule.required()}),
            defineField({
              name: 'options',
              type: 'array',
              of: [defineArrayMember({type: 'string'})],
              validation: (rule) => rule.required().min(1),
            }),
          ],
          preview: {select: {title: 'label', subtitle: 'options.0'}},
        }),
      ],
    }),
    defineField({name: 'classicPrice', type: 'string', fieldset: 'tiers', hidden: true}),
    defineField({name: 'specialtyPrice', type: 'string', fieldset: 'tiers', hidden: true}),
    defineField({
      name: 'sizes',
      hidden: true,
      title: 'Size Options (optional)',
      type: 'array',
      description: 'Per-size pricing, such as 8" Round. Shown in the Price List.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'size',
          fields: [
            defineField({name: 'label', type: 'string', validation: (rule) => rule.required()}),
            defineField({name: 'price', type: 'string', validation: (rule) => rule.required()}),
          ],
          preview: {select: {title: 'label', subtitle: 'price'}},
        }),
      ],
    }),
    defineField({
      name: 'flavors',
      title: 'Classic Flavors',
      type: 'array',
      description: 'Pick from the list, or create a new flavor if it is not there yet. Drag to reorder.',
      of: [defineArrayMember({type: 'reference', to: [{type: 'flavor'}]})],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'specialtyFlavors',
      title: 'Specialty Flavors',
      type: 'array',
      description: 'Pick from the list, or create a new flavor if it is not there yet. Drag to reorder.',
      of: [defineArrayMember({type: 'reference', to: [{type: 'flavor'}]})],
      validation: (rule) => rule.unique(),
    }),
    defineField({name: 'image', type: 'image', options: {hotspot: true}}),
    defineField({
      name: 'isFeatured',
      title: 'Show on Home Page',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'isBestSeller',
      title: 'Show in Fan Favorites',
      type: 'boolean',
      initialValue: false,
    }),
  ],
  preview: {
    select: {title: 'title', subtitle: 'category', media: 'image'},
  },
})
