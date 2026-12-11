import {defineField, type SlugIsUniqueValidator, type SlugValue} from 'sanity'
import {LANGUAGES} from '../languages'

// Campo requerido por @sanity/document-internationalization.
// Visible (solo lectura) para que marketing vea en qué idioma está la página.
// La versión en el otro idioma se enlaza desde el menú "Translations" del documento:
// el plugin solo permite enlazar documentos del mismo tipo (página ↔ página, servicio ↔ servicio…).
export const languageField = defineField({
  name: 'language',
  title: 'Idioma',
  type: 'string',
  readOnly: true,
  options: {list: LANGUAGES.map((l) => ({title: l.title, value: l.id})), layout: 'radio', direction: 'horizontal'},
  description: 'EN = sitio de Estados Unidos (/) · ES = Latinoamérica (/latam). Para enlazar la versión en el otro idioma usa el menú "Translations" (arriba a la derecha).',
  validation: (r) => r.required().error('Falta el idioma. Crea el documento desde la lista EN o ES.'),
})

// Slug único por tipo + idioma (permite el mismo slug en EN y ES)
export const isUniquePerLanguage: SlugIsUniqueValidator = async (slug, context) => {
  const {document, getClient} = context
  const client = getClient({apiVersion: '2024-10-01'})
  const id = document?._id.replace(/^drafts\./, '')
  const params = {draft: `drafts.${id}`, published: id, slug, type: document?._type, language: (document as any)?.language ?? null}
  const query = `!defined(*[_type == $type && !(_id in [$draft, $published]) && slug.current == $slug && language == $language][0]._id)`
  return client.fetch(query, params)
}

// Genera slugs en minúsculas, sin tildes ni espacios: "Gestión del Cambio" → "gestion-del-cambio"
export const slugify = (input: string) =>
  input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120)

// Minúsculas, sin barra inicial ni final. Se permiten "/" internas para rutas anidadas
// que ya existen (ej. "advisory-services/change-management").
export const validateSlugFormat = (value?: SlugValue) => {
  const s = value?.current
  if (!s) return true
  if (s !== s.toLowerCase()) return 'El slug debe ir en minúsculas'
  if (s.endsWith('/')) return 'El slug no puede terminar en "/"'
  if (s.startsWith('/')) return 'El slug no puede empezar con "/"'
  if (s.includes('//')) return 'El slug no puede tener "//"'
  if (!/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(s)) return 'Usa solo letras minúsculas sin tildes, números, guiones y "/"'
  return true
}

const SLUG_DESCRIPTION =
  'Minúsculas, sin tildes ni barra final. Las páginas que ya existen en doctums.com conservan su slug: si lo cambias, crea una redirección.'

export const slugField = (source = 'title') =>
  defineField({
    name: 'slug',
    title: 'Slug',
    type: 'slug',
    description: SLUG_DESCRIPTION,
    options: {source, maxLength: 120, slugify, isUnique: isUniquePerLanguage},
    validation: (r) => r.required().custom(validateSlugFormat),
  })

// Igual que slugField pero sin idioma (tipos que no se traducen, ej. person)
export const slugFieldNoLanguage = (source = 'name') =>
  defineField({
    name: 'slug',
    title: 'Slug',
    type: 'slug',
    description: SLUG_DESCRIPTION,
    options: {source, maxLength: 120, slugify},
    validation: (r) => r.required().custom(validateSlugFormat),
  })

// URL del sitio actual (Webflow) para armar y probar el mapa de redirecciones 301
export const legacyUrlField = defineField({
  name: 'legacyUrl',
  title: 'URL en el sitio actual',
  type: 'string',
  description: 'Ruta de esta página en el doctums.com actual (Webflow), ej. /advisory-services/change-management. Se usa para el mapa de redirecciones. Déjalo vacío si la página es nueva.',
  group: 'seo',
  validation: (r) =>
    r.custom((v?: string) => {
      if (!v) return true
      if (/^https?:\/\//i.test(v)) return 'Escribe solo la ruta, sin dominio (ej. /blog/mi-articulo)'
      if (!v.startsWith('/')) return 'Debe empezar con "/"'
      if (v.length > 1 && v.endsWith('/')) return 'Sin barra final'
      return true
    }),
})

// Fechas visibles en artículos y casos
export const publishedAtField = defineField({
  name: 'publishedAt',
  title: 'Fecha de publicación',
  type: 'datetime',
  description: 'Se muestra en la página.',
  initialValue: () => new Date().toISOString(),
  validation: (r) => r.required(),
  group: 'content',
})

export const updatedAtField = defineField({
  name: 'updatedAt',
  title: 'Fecha de actualización',
  type: 'datetime',
  description: 'Se muestra en la página como "Actualizado el…". Cámbiala solo cuando actualices el contenido de fondo, no por correcciones menores.',
  group: 'content',
  validation: (r) =>
    r.custom((value, ctx) => {
      const published = (ctx.document as any)?.publishedAt
      if (value && published && new Date(value as string) < new Date(published)) return 'No puede ser anterior a la fecha de publicación'
      return true
    }),
})

export const docGroups = [
  {name: 'content', title: 'Contenido', default: true},
  {name: 'seo', title: 'SEO'},
]

// Idioma visible/editable para singletons (siteSettings-en / siteSettings-es)
export const singletonLanguageField = defineField({
  name: 'language',
  title: 'Idioma',
  type: 'string',
  options: {list: [{title: 'English (US)', value: 'en'}, {title: 'Español (LATAM)', value: 'es'}], layout: 'radio', direction: 'horizontal'},
  validation: (r) => r.required(),
})
