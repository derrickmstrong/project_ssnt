import {defineArrayMember, defineField, defineType} from 'sanity'
import {TagIcon} from '@sanity/icons/Tag'
import {PriceEditor} from '../../components/PriceEditor'

// One place for every price on the Menu page. Each row is matched to a menu item
// by its name, so the owner updates prices here and never has to open the items.
export const priceList = defineType({
  name: 'priceList',
  title: 'Prices',
  type: 'document',
  icon: TagIcon,
  fields: [
    defineField({
      name: 'entries',
      title: 'Prices',
      type: 'array',
      components: {input: PriceEditor},
      description:
        'Every menu item is listed below by section. Type the prices, then Publish. One row per menu item. The "Menu item" name must match the item name on the Menu document. A row here replaces any price typed on the item itself.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'priceEntry',
          fields: [
            defineField({
              name: 'item',
              title: 'Menu item',
              type: 'string',
              description: 'Type the item name exactly as it appears on the Menu (for example "Cupcakes").',
              validation: (rule) =>
                rule.required().custom(async (value, context) => {
                  if (!value) return true
                  const titles: string[] = await context
                    .getClient({apiVersion: '2024-01-01'})
                    .fetch(`*[_id in ["menu","drafts.menu"]].items[].title`)
                  const ok = titles.some((t) => t && t.trim().toLowerCase() === value.trim().toLowerCase())
                  return ok ? true : {message: 'No menu item has this name. Check the spelling.', level: 'warning'}
                }),
            }),
            defineField({
              name: 'price',
              type: 'string',
              description: 'Examples: "$20/dozen", "Starting at $85/each", "Ask for a quote".',
            }),
            defineField({
              name: 'priceAction',
              title: 'Order Button',
              type: 'string',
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
            defineField({name: 'classicPrice', title: 'Classic price (optional)', type: 'string'}),
            defineField({name: 'specialtyPrice', title: 'Specialty price (optional)', type: 'string'}),
            defineField({
              name: 'sizes',
              title: 'Size options (optional)',
              type: 'array',
              description: 'Per-size pricing, such as 8" Round.',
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
          ],
          preview: {select: {title: 'item', subtitle: 'price'}},
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Prices'})},
})
