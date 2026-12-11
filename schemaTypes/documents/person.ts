import {defineField, defineType} from 'sanity'
import {UserIcon} from '@sanity/icons/User'
import {slugFieldNoLanguage, legacyUrlField, docGroups} from './_shared'

// Miembros del equipo y autores del blog.
// Cada autor tiene página propia (/blog/author/<slug>, ver docs/SEO.md) con nombre, cargo, foto y bio.
export const person = defineType({
  name: 'person',
  title: 'Persona',
  type: 'document',
  icon: UserIcon,
  groups: docGroups,
  fields: [
    defineField({name: 'name', title: 'Nombre', type: 'string', validation: (r) => r.required(), group: 'content'}),
    defineField({name: 'firstName', title: 'Member Name', type: 'string', group: 'content'}),
    defineField({name: 'lastName', title: 'Member Last Name', type: 'string', group: 'content'}),
    {...slugFieldNoLanguage('name'), group: 'content', description: 'URL de la página de autor. Minúsculas, sin tildes ni barra final.'},
    defineField({name: 'role', title: 'Cargo (EN)', type: 'string', group: 'content', description: 'Se muestra junto al nombre en los artículos y en la página de autor.'}),
    defineField({name: 'roleEs', title: 'Cargo (ES)', type: 'string', group: 'content'}),
    defineField({name: 'photo', title: 'Foto', type: 'imageWithAlt', group: 'content'}),
    defineField({name: 'bio', title: 'Bio (EN)', type: 'blockContent', group: 'content'}),
    defineField({name: 'bioEs', title: 'Bio (ES)', type: 'blockContent', group: 'content'}),
    defineField({name: 'linkedin', title: 'LinkedIn', type: 'url', group: 'content'}),
    defineField({name: 'isTeamMember', title: 'Mostrar en /team', type: 'boolean', initialValue: false, group: 'content'}),
    defineField({name: 'isOrganization', title: 'Es autor institucional (Doctums Team)', type: 'boolean', initialValue: false, group: 'content'}),
    defineField({name: 'orderRank', title: 'Orden en el equipo', type: 'number', group: 'content'}),
    defineField({name: 'seo', title: 'SEO de la página de autor', type: 'seo', group: 'seo'}),
    legacyUrlField,
    defineField({name: 'webflow', title: 'Webflow (migración)', type: 'webflowMeta', hidden: ({value}) => !value}),
  ],
  orderings: [{title: 'Orden', name: 'order', by: [{field: 'orderRank', direction: 'asc'}]}],
  preview: {select: {title: 'name', subtitle: 'role', media: 'photo'}},
})
