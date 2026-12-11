import {defineField, defineType} from 'sanity'
import {altField} from './imageWithAlt'

// SEO editable por marketing en cada tipo de contenido.
// Reglas de respaldo (las aplica el frontend, ver docs/SEO.md):
//  - metaTitle vacío      → título de la página
//  - canonicalUrl vacío   → URL propia de la página
//  - ogImage vacía        → imagen principal de la página
//  - index = false        → <meta name="robots" content="noindex"> y fuera del sitemap
//    (vacío cuenta como true: se indexa)
export const seo = defineType({
  name: 'seo',
  title: 'SEO',
  type: 'object',
  options: {collapsible: true, collapsed: false},
  fields: [
    defineField({
      name: 'metaTitle',
      title: 'Título SEO',
      type: 'string',
      description: 'Hasta 60 caracteres. Si lo dejas vacío se usa el título de la página.',
      validation: (r) => r.max(60).error('Máximo 60 caracteres'),
    }),
    defineField({
      name: 'metaDescription',
      title: 'Meta descripción',
      type: 'text',
      rows: 3,
      description: 'Hasta 155 caracteres. Obligatoria en servicios.',
      validation: (r) => [
        r.max(155).error('Máximo 155 caracteres'),
        r.custom((v, ctx) => (ctx.document?._type === 'servicePage' && !(v as string)?.trim() ? 'La meta descripción es obligatoria en servicios' : true)),
      ],
    }),
    defineField({
      name: 'canonicalUrl',
      title: 'URL canónica',
      type: 'url',
      description: 'Opcional. Déjala vacía para usar la URL propia de la página. Úsala solo si este contenido está duplicado en otra URL.',
      validation: (r) => r.uri({scheme: ['https', 'http']}),
    }),
    defineField({
      name: 'index',
      title: 'Indexar en buscadores',
      type: 'boolean',
      initialValue: true,
      options: {layout: 'checkbox'},
      description: 'Encendida por defecto: la página se indexa y aparece en el sitemap. Si la apagas, la página no se indexa (noindex) y sale del sitemap.',
    }),
    defineField({
      name: 'ogImage',
      title: 'Imagen para redes sociales',
      type: 'image',
      options: {hotspot: true},
      description: 'Recomendado 1200 × 630 px. Si la dejas vacía se usa la imagen principal de la página.',
      fields: [altField],
    }),
  ],
})
