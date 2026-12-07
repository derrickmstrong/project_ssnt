import {defineArrayMember, defineField, defineType} from 'sanity'
import {HomeIcon} from '@sanity/icons/Home'

export const homePage = defineType({
  name: 'homePage',
  title: 'Home Page',
  type: 'document',
  icon: HomeIcon,
  groups: [
    {name: 'hero', title: 'Top banner', default: true},
    {name: 'howItWorks', title: 'How it works'},
    {name: 'stories', title: 'Story cards'},
    {name: 'instagram', title: 'Instagram'},
    {name: 'kind', title: 'Kind words'},
  ],
  fields: [
    defineField({
      name: 'heroHeading', group: 'hero',
      title: 'Main headline',
      type: 'string',
      description: 'Big headline at the top of the Home page. Leave empty to use the first banner slide heading.',
    }),
    defineField({
      name: 'heroTagline', group: 'hero',
      title: 'Tagline',
      type: 'text',
      rows: 2,
      description: 'A short line under the headline.',
    }),
    defineField({
      name: 'heroSlides', group: 'hero',
      title: 'Banner Slides',
      type: 'array',
      description: 'The big rotating banner at the top. Drag to reorder.',
      of: [defineArrayMember({type: 'heroSlide'})],
    }),
    defineField({
      name: 'ctaBlocks', group: 'stories',
      title: 'Info Sections',
      type: 'array',
      description: 'The picture-and-text sections under the banner. Drag to reorder.',
      of: [defineArrayMember({type: 'ctaBlock'})],
    }),
    defineField({name: 'howItWorksHeading', group: 'howItWorks', title: 'How it works: heading', type: 'string', initialValue: 'How ordering works'}),
    defineField({
      name: 'howItWorksSteps', group: 'howItWorks',
      title: 'How it works: steps',
      type: 'array',
      description: 'Usually three short steps. Drag to reorder.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'step',
          fields: [
            defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
            defineField({name: 'text', type: 'text', rows: 2}),
          ],
          preview: {select: {title: 'title', subtitle: 'text'}},
        }),
      ],
    }),
    defineField({
      name: 'instagramHeading', group: 'instagram',
      title: 'Instagram section heading',
      type: 'string',
      initialValue: 'Follow along',
    }),
    defineField({
      name: 'instagramText', group: 'instagram',
      title: 'Instagram section text',
      type: 'string',
      initialValue: 'See what is fresh out of the kitchen.',
    }),
    defineField({
      name: 'instagramButtonText', group: 'instagram',
      title: 'Instagram button text',
      type: 'string',
      initialValue: 'Follow on Instagram',
    }),
    defineField({
      name: 'instagramPosts', group: 'instagram',
      title: 'Instagram posts to show',
      type: 'array',
      description:
        'Paste the web address of up to 6 Instagram posts (open a post on instagram.com and copy the address, like https://www.instagram.com/p/AbC123/). They appear on the Home page as live Instagram posts. Leave empty to show a photo grid that links to your Instagram page.',
      of: [defineArrayMember({type: 'url', validation: (rule) => rule.uri({scheme: ['https']})})],
      validation: (rule) => rule.max(6),
    }),
    defineField({
      name: 'testimonials', group: 'kind',
      type: 'array',
      description: 'Customer quotes shown as cards near the bottom of the Home page.',
      of: [defineArrayMember({type: 'testimonial'})],
    }),
    defineField({
      name: 'testimonialsHeading', group: 'kind',
      title: 'Testimonials heading',
      type: 'string',
      initialValue: 'Kind words',
    }),
  ],
  preview: {prepare: () => ({title: 'Home Page'})},
})
