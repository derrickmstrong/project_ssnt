import {defineField, defineType} from 'sanity'
import {StarIcon} from '@sanity/icons/Star'

export const flavor = defineType({
  name: 'flavor',
  title: 'Flavor',
  type: 'document',
  icon: StarIcon,
  fields: [
    defineField({
      name: 'name',
      type: 'string',
      description: 'Shown on the Full Menu exactly as typed. Emojis are fine, like "🍓Strawberry".',
      validation: (rule) =>
        rule.required().custom(async (name, context) => {
          if (!name) return true
          const client = context.getClient({apiVersion: '2025-01-01'})
          const id = context.document?._id?.replace(/^drafts\./, '')
          const count = await client.fetch(
            'count(*[_type == "flavor" && lower(name) == lower($name) && !(_id in [$id, "drafts." + $id])])',
            {name, id},
          )
          return count === 0 || 'A flavor with this name already exists'
        }),
    }),
    defineField({
      name: 'hidden',
      title: 'Hide this flavor',
      type: 'boolean',
      description:
        'Turn on to take this flavor off the Menu page and the order form everywhere it is used (for example, out of season). Turn off to bring it back. Click Publish after changing it.',
      initialValue: false,
    }),
  ],
  orderings: [{title: 'Name', name: 'nameAsc', by: [{field: 'name', direction: 'asc'}]}],
  preview: {
    select: {title: 'name', hidden: 'hidden'},
    prepare: ({title, hidden}) => ({title, subtitle: hidden ? 'HIDDEN from the site' : undefined}),
  },
})
