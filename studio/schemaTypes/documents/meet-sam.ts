import {defineField, defineType} from 'sanity'
import {UserIcon} from '@sanity/icons/User'

export const meetSam = defineType({
  name: 'meetSam',
  title: 'Meet Sam',
  type: 'document',
  icon: UserIcon,
  groups: [
    {name: 'story', title: 'Story', default: true},
    {name: 'photo', title: 'Photo'},
    {name: 'buttons', title: 'Buttons'},
  ],
  fields: [
    defineField({name: 'heading', type: 'string', initialValue: 'Meet Sam', group: 'story'}),
    defineField({
      name: 'intro',
      title: 'Intro',
      type: 'text',
      rows: 4,
      group: 'story',
      description: 'The opening paragraph, shown larger at the top of the page.',
    }),
    defineField({
      name: 'body',
      title: 'Body',
      type: 'text',
      rows: 14,
      group: 'story',
      description:
        'The rest of the story. Leave a blank line between paragraphs. A single very long block is split into short paragraphs automatically.',
    }),
    defineField({name: 'bio', type: 'text', hidden: true, group: 'story', description: 'Old combined text, replaced by Intro and Body.'}),
    defineField({
      name: 'photo',
      type: 'image',
      group: 'photo',
      options: {hotspot: true},
      description:
        'Shown large on the right of the page. Use the hotspot tool (the crop icon on the image) to mark the point that must stay in view, usually the face.',
    }),
    defineField({
      name: 'photoFadePercent',
      title: 'Photo edge fade (%)',
      type: 'number',
      group: 'photo',
      initialValue: 10,
      validation: (rule) => rule.min(0).max(60),
      description:
        "How much of the photo's left edge fades into the page (its bottom edge on phones). 0 is a hard edge, 25 is the default, 60 is a very soft fade.",
    }),
    defineField({
      name: 'photoOpacityPercent',
      title: 'Photo strength (%)',
      type: 'number',
      group: 'photo',
      initialValue: 65,
      validation: (rule) => rule.min(10).max(100),
      description:
        'How solid the whole photo is. 100 is full strength, lower values wash the entire photo into the page background. Between 10 and 100.',
    }),
    defineField({
      name: 'photoVerticalPercent',
      title: 'Photo position up/down (%)',
      type: 'number',
      group: 'photo',
      initialValue: 80,
      validation: (rule) => rule.min(0).max(100),
      description:
        'Slides the picture inside its frame. Higher numbers move the picture UP, lower numbers move it down. 0 is the starting position and 100 lifts it the most.',
    }),
    defineField({
      name: 'photoWidthPercent',
      title: 'Photo width (% of the page)',
      type: 'number',
      group: 'photo',
      initialValue: 45,
      validation: (rule) => rule.min(25).max(65),
      description: 'On computers and tablets. Between 25 and 65.',
    }),
    defineField({
      name: 'primaryButtonText',
      title: 'First button text',
      type: 'string',
      group: 'buttons',
      initialValue: 'Order something sweet',
      description: 'Goes to the Order page.',
    }),
    defineField({
      name: 'secondaryButtonText',
      title: 'Second button text',
      type: 'string',
      group: 'buttons',
      initialValue: 'See the menu',
      description: 'Goes to the Menu page.',
    }),
  ],
  preview: {prepare: () => ({title: 'Meet Sam'})},
})
