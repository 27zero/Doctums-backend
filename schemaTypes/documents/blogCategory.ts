import {defineField, defineType} from 'sanity'
import {TagIcon} from '@sanity/icons/Tag'
import {languageField, slugField, legacyUrlField, docGroups} from './_shared'

export const blogCategory = defineType({
  name: 'blogCategory',
  title: 'Categoría del blog',
  type: 'document',
  icon: TagIcon,
  groups: docGroups,
  fields: [
    languageField,
    defineField({name: 'title', title: 'Nombre', type: 'string', validation: (r) => r.required(), group: 'content'}),
    {...slugField(), group: 'content'},
    defineField({name: 'description', title: 'Descripción', type: 'text', rows: 3, group: 'content'}),
    defineField({name: 'image', title: 'Category Image', type: 'imageWithAlt', group: 'content'}),
    defineField({name: 'orderRank', title: 'Orden', type: 'number', group: 'content'}),
    defineField({name: 'seo', title: 'SEO', type: 'seo', group: 'seo'}),
    legacyUrlField,
    defineField({name: 'webflow', title: 'Webflow (migración)', type: 'webflowMeta', hidden: ({value}) => !value}),
  ],
  orderings: [{title: 'Orden', name: 'order', by: [{field: 'orderRank', direction: 'asc'}]}],
})
