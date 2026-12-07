import {defineArrayMember, defineField, defineType} from 'sanity'
import {HomeIcon} from '@sanity/icons/Home'

export const homePage = defineType({
  name: 'homePage',
  title: 'Home Page',
  type: 'document',
  icon: HomeIcon,
  fields: [
    defineField({
      name: 'heroSlides',
      title: 'Banner Slides',
      type: 'array',
      description: 'The big rotating banner at the top. Drag to reorder.',
      of: [defineArrayMember({type: 'heroSlide'})],
    }),
    defineField({
      name: 'ctaBlocks',
      title: 'Info Sections',
      type: 'array',
      description: 'The picture-and-text sections under the banner. Drag to reorder.',
      of: [defineArrayMember({type: 'ctaBlock'})],
    }),
    defineField({
      name: 'testimonials',
      type: 'array',
      description: 'Customer quotes shown as cards near the bottom of the Home page.',
      of: [defineArrayMember({type: 'testimonial'})],
    }),
    defineField({
      name: 'testimonialsHeading',
      title: 'Testimonials heading',
      type: 'string',
      initialValue: 'Kind words',
    }),
  ],
  preview: {prepare: () => ({title: 'Home Page'})},
})
