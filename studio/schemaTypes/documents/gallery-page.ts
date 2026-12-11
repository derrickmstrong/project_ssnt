import {defineArrayMember, defineField, defineType} from 'sanity'
import {ImagesIcon} from '@sanity/icons/Images'

export const galleryPage = defineType({
  name: 'galleryPage',
  title: 'Gallery',
  type: 'document',
  icon: ImagesIcon,
  groups: [
    {name: 'photos', title: 'Photos', default: true},
    {name: 'wording', title: 'Wording'},
  ],
  fields: [
    defineField({
      name: 'images',
      title: 'Photos',
      type: 'array',
      group: 'photos',
      description: 'Drag to reorder. Photos show on the Gallery page in this order.',
      of: [defineArrayMember({type: 'galleryImage'})],
      options: {layout: 'grid'},
    }),
    defineField({
      name: 'photosPerPage',
      title: 'Photos shown at a time',
      type: 'number',
      group: 'photos',
      initialValue: 48,
      description: 'How many photos show at first, and how many more each "Show more photos" click adds. Multiples of 12 keep the rows full on phones, tablets and computers.',
      validation: (rule) => rule.integer().min(4).max(200),
    }),
    defineField({name: 'heading', type: 'string', group: 'wording', initialValue: 'Gallery'}),
    defineField({
      name: 'intro',
      title: 'Intro line',
      type: 'text',
      rows: 2,
      group: 'wording',
      initialValue: 'Cakes, cookies and treats made for celebrations big and small.',
    }),
    defineField({
      name: 'orderTileHeading',
      title: 'Order tile: heading',
      type: 'string',
      group: 'wording',
      initialValue: 'See something you love?',
      description: 'The pink tile inside the photo grid.',
    }),
    defineField({
      name: 'orderTileButton',
      title: 'Order tile: link text',
      type: 'string',
      group: 'wording',
      initialValue: 'Start an order',
    }),
    defineField({
      name: 'instagramTileText',
      title: 'Instagram tile: text',
      type: 'string',
      group: 'wording',
      initialValue: 'More on Instagram',
      description: 'The blue tile in the grid. It links to your Instagram page (set in Site Settings).',
    }),
  ],
  preview: {prepare: () => ({title: 'Gallery'})},
})
