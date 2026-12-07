import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {schemaTypes, singletonTypes} from './schemaTypes'
import {structure} from './structure'

export default defineConfig({
  name: 'default',
  title: "Sam's Sweets and Treats",

  projectId: 'ivv3dymp',
  dataset: 'production',

  plugins: [structureTool({structure})],

  schema: {
    types: schemaTypes,
    // Singletons can't be created or duplicated from the "New document" menu.
    templates: (templates) => templates.filter(({schemaType}) => !singletonTypes.includes(schemaType)),
  },

  document: {
    actions: (input, {schemaType}) =>
      singletonTypes.includes(schemaType)
        ? input.filter(({action}) => action && !['unpublish', 'delete', 'duplicate'].includes(action))
        : input,
  },
})
