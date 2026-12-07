import {defineArrayMember, defineField, defineType} from 'sanity'
import {ThListIcon} from '@sanity/icons/ThList'

export const menu = defineType({
  name: 'menu',
  title: 'Menu',
  type: 'document',
  icon: ThListIcon,
  groups: [
    {name: 'items', title: 'Menu items', default: true},
    {name: 'images', title: 'Section images'},
    {name: 'wording', title: 'Wording'},
  ],
  fields: [
    defineField({
      name: 'items',
      group: 'items',
      type: 'array',
      description:
        'Everything on the Menu page, including prices and sizes. Drag to reorder.',
      of: [defineArrayMember({type: 'menuItem'})],
    }),
    defineField({
      name: 'sweetImage',
      title: 'Image at top of Sweets',
      type: 'image',
      group: 'images',
      options: {hotspot: true},
      description: 'Optional wide banner shown above the Sweets section. Leave empty for none.',
    }),
    defineField({
      name: 'treatImage',
      title: 'Image at top of Treats',
      type: 'image',
      group: 'images',
      options: {hotspot: true},
      description: 'Optional wide banner shown above the Treats section. Leave empty for none.',
    }),
    defineField({
      name: 'specialtyImage',
      title: 'Image at top of Specialty',
      type: 'image',
      group: 'images',
      options: {hotspot: true},
      description: 'Optional wide banner shown above the Specialty section. Leave empty for none.',
    }),
    defineField({name: 'pageHeading', type: 'string', group: 'wording', initialValue: 'Menu', description: 'The big title at the top of the Menu page.'}),
    defineField({name: 'sweetHeading', title: 'Section heading: Sweets', type: 'string', group: 'wording', initialValue: 'Sweets'}),
    defineField({name: 'treatHeading', title: 'Section heading: Treats', type: 'string', group: 'wording', initialValue: 'Treats'}),
    defineField({name: 'specialtyHeading', title: 'Section heading: Specialty', type: 'string', group: 'wording', initialValue: 'Specialty'}),
    defineField({name: 'flavorsHeading', title: 'Flavors panel heading', type: 'string', group: 'wording', initialValue: 'Flavors'}),
    defineField({
      name: 'flavorsNote',
      title: 'Flavors panel note',
      type: 'string',
      group: 'wording',
      description: 'Optional. Leave empty to use "Choose any for our cupcakes and cakes." (built from the items that share the list).',
    }),
    defineField({name: 'noteHeading', title: 'Note heading (bottom of page)', type: 'string', group: 'wording', initialValue: 'Good to know'}),
    defineField({name: 'sizesHeading', title: 'Sizes heading', type: 'string', group: 'wording', initialValue: 'Sizes & pricing'}),
  ],
  preview: {prepare: () => ({title: 'Menu'})},
})
