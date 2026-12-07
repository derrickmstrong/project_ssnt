import {defineArrayMember, defineField, defineType} from 'sanity'
import {HomeIcon} from '@sanity/icons/Home'

export const homePage = defineType({
  name: 'homePage',
  title: 'Home Page',
  type: 'document',
  icon: HomeIcon,
  fields: [
    defineField({
      name: 'layout',
      title: 'Layout',
      type: 'string',
      description: 'Which Home page design visitors see.',
      options: {
        list: [
          {title: '1. Collage', value: 'collage'},
          {title: '2. Cinematic', value: 'cinematic'},
          {title: '3. Menu first', value: 'menu-first'},
          {title: '4. Storybook', value: 'storybook'},
        ],
        layout: 'radio',
      },
      initialValue: 'collage',
    }),
    defineField({
      name: 'showLayoutPicker',
      title: 'Show layout picker',
      type: 'boolean',
      description: 'Shows a small switcher on the Home page for trying the four designs. Turn off once you have chosen.',
      initialValue: true,
    }),
    defineField({
      name: 'heroHeading',
      title: 'Main headline',
      type: 'string',
      description: 'Big headline at the top of the Home page. Leave empty to use the first banner slide heading.',
    }),
    defineField({
      name: 'heroTagline',
      title: 'Tagline',
      type: 'text',
      rows: 2,
      description: 'A short line under the headline.',
    }),
    defineField({
      name: 'featuredHeading',
      title: 'Featured treats heading',
      type: 'string',
      initialValue: 'Fan favorites',
    }),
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
