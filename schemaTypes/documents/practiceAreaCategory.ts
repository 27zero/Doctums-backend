import {defineField, defineType} from 'sanity'
import {FolderIcon} from '@sanity/icons/Folder'
import {languageField, slugField, legacyUrlField, docGroups} from './_shared'
import {altField} from '../objects/imageWithAlt'

export const practiceAreaCategory = defineType({
  name: 'practiceAreaCategory',
  title: 'Categoría de práctica',
  type: 'document',
  icon: FolderIcon,
  groups: docGroups,
  fields: [
    languageField,
    defineField({name: 'title', title: 'Nombre', type: 'string', validation: (r) => r.required(), group: 'content'}),
    {...slugField(), group: 'content'},
    defineField({name: 'description', title: 'Descripción (Advisory Services - Description)', type: 'text', rows: 3, group: 'content'}),
    defineField({name: 'cardImage', title: 'Card Image', type: 'imageWithAlt', group: 'content'}),
    defineField({name: 'icon', title: 'Ícono', type: 'image', fields: [altField], group: 'content'}),
    defineField({name: 'practiceAreas', title: 'Practice Areas', type: 'array', of: [{type: 'reference', to: [{type: 'practiceArea'}], weak: true}], group: 'content'}),
    defineField({name: 'orderRank', title: 'Orden', type: 'number', group: 'content'}),
    defineField({name: 'seo', title: 'SEO', type: 'seo', group: 'seo'}),
    legacyUrlField,
    defineField({name: 'webflow', title: 'Webflow (migración)', type: 'webflowMeta', hidden: ({value}) => !value}),
  ],
})
