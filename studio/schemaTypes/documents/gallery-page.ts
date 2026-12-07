import {defineArrayMember, defineField, defineType} from 'sanity'
import {ImagesIcon} from '@sanity/icons/Images'

export const galleryPage = defineType({
  name: 'galleryPage',
  title: 'Gallery',
  type: 'document',
  icon: ImagesIcon,
  fields: [
    defineField({
      name: 'images',
      title: 'Photos',
      type: 'array',
      description: 'Drag to reorder. Photos show on the Gallery page in this order.',
      of: [defineArrayMember({type: 'galleryImage'})],
      options: {layout: 'grid'},
    }),
  ],
  preview: {prepare: () => ({title: 'Gallery'})},
})
