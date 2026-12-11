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
      name: 'hidden',
      title: 'Hide this item',
      type: 'boolean',
      initialValue: false,
      description:
        'Turn on to take this item off the website (Menu page, Home page and order form) without deleting it, for example when it is out of season. Turn off to bring it back. Click Publish after changing it.',
    }),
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
      name: 'orderDesignIdeas',
      title: 'Design ideas box',
      type: 'string',
      fieldset: 'orderForm',
      description:
        'Whether the order form asks for design ideas for this item. Leave empty to use the default: required for Custom Cakes, Tier Cakes and Cake Tastings; not asked for Lemon Squares and Specialty items; optional for everything else.',
      options: {
        list: [
          {title: 'Optional', value: 'optional'},
          {title: 'Required', value: 'required'},
          {title: 'Do not ask', value: 'none'},
        ],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'orderFlavorPick',
      title: 'Flavor choice',
      type: 'string',
      fieldset: 'orderForm',
      description:
        'How customers choose flavors in the order form. Leave empty for the default: checkboxes for Cake Tastings, one flavor for everything else.',
      options: {
        list: [
          {title: 'One flavor (dropdown)', value: 'one'},
          {title: 'Several flavors (checkboxes, up to the quantity they pick)', value: 'several'},
        ],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'orderFlavorsFrom',
      title: 'Use the flavors of',
      type: 'string',
      fieldset: 'orderForm',
      description:
        'Only for items with no flavors of their own. Type the exact name of another menu item, like "Cakes", to offer its flavors in the order form. Leave empty for the default (Cake Tastings use Cakes).',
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
            defineField({
              name: 'optional',
              title: 'Customers can skip this',
              type: 'boolean',
              initialValue: false,
              description: 'Off: customers must pick one before sending the order. On: they can leave it empty.',
            }),
          ],
          preview: {
            select: {title: 'label', subtitle: 'options.0', optional: 'optional'},
            prepare: ({title, subtitle, optional}) => ({title: optional ? `${title} (optional)` : title, subtitle}),
          },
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
    select: {title: 'title', category: 'category', media: 'image', hidden: 'hidden'},
    prepare: ({title, category, media, hidden}) => ({
      title: hidden ? `${title} (hidden)` : title,
      subtitle: category,
      media,
    }),
  },
})
