import {defineArrayMember, defineField, defineType} from 'sanity'
import {TagIcon} from '@sanity/icons/Tag'

// The dot method (see instagram-connection.ts): this document's _id is "coupons.list",
// so the public website cannot read it and nobody can scrape your codes. The order form
// checks a typed code through the site's server function, which holds a Sanity token.
export const couponList = defineType({
  name: 'couponList',
  title: 'Coupons',
  type: 'document',
  icon: TagIcon,
  liveEdit: true, // saves immediately: no Draft/Publish step
  fields: [
    defineField({
      name: 'coupons',
      title: 'Coupon codes',
      type: 'array',
      description:
        'Customers type a code on the order form and the discount comes off their items (not delivery, rush or table setup fees). Codes are not case sensitive.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'coupon',
          fields: [
            defineField({
              name: 'code',
              type: 'string',
              description: 'What the customer types, for example SWEET10. No spaces.',
              validation: (rule) =>
                rule
                  .required()
                  .regex(/^\S+$/, {name: 'no spaces', invert: false})
                  .custom((code, context) => {
                    const list = ((context.document as {coupons?: {code?: string}[]})?.coupons || [])
                    const n = String(code || '').toLowerCase()
                    return list.filter((c) => String(c.code || '').toLowerCase() === n).length > 1
                      ? 'Another coupon already uses this code'
                      : true
                  }),
            }),
            defineField({
              name: 'description',
              type: 'string',
              description: 'For you only, for example "Spring open house".',
            }),
            defineField({
              name: 'discountType',
              title: 'Type of discount',
              type: 'string',
              options: {
                list: [
                  {title: 'Percent off', value: 'percent'},
                  {title: 'Dollars off', value: 'amount'},
                ],
                layout: 'radio',
              },
              initialValue: 'percent',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'value',
              title: 'Amount',
              type: 'number',
              description: 'A number: 10 means 10% off or $10 off, depending on the type above.',
              validation: (rule) => rule.required().greaterThan(0),
            }),
            defineField({
              name: 'minSubtotal',
              title: 'Minimum items total ($)',
              type: 'number',
              description: 'Optional. The coupon only works when the items add up to at least this much.',
              validation: (rule) => rule.min(0),
            }),
            defineField({name: 'startDate', type: 'date', description: 'Optional. Works starting this day.'}),
            defineField({name: 'endDate', type: 'date', description: 'Optional. Stops working after this day.'}),
            defineField({
              name: 'active',
              title: 'Turned on',
              type: 'boolean',
              description: 'Turn off to pause a coupon without deleting it.',
              initialValue: true,
            }),
          ],
          preview: {
            select: {code: 'code', type: 'discountType', value: 'value', active: 'active', end: 'endDate'},
            prepare: ({code, type, value, active, end}) => ({
              title: code || 'New coupon',
              subtitle: `${type === 'amount' ? `$${value} off` : `${value}% off`}${end ? ` · until ${end}` : ''}${active === false ? ' · OFF' : ''}`,
            }),
          },
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Coupons'})},
})
