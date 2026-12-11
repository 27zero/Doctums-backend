// Rutas públicas de cada tipo de contenido. Fuente única para:
//  - el mapa de redirecciones (scripts/redirect-map.ts)
//  - el frontend (canonical por defecto, sitemap, hreflang)
// ⚠ Confirmar con desarrollo antes de publicar el sitio nuevo.

export const SITE_URL = 'https://www.doctums.com'

// EN = Estados Unidos (/), ES = Latinoamérica (/latam)
export const LANGUAGE_PREFIX: Record<string, string> = {en: '', es: '/latam'}

const ROUTES: Record<string, (slug: string) => string> = {
  page: (s) => (s === 'home' ? '/' : `/${s}`),
  servicePage: (s) => `/${s}`,
  post: (s) => `/blog/${s}`,
  caseStudy: (s) => `/case-studies/${s}`,
  practiceArea: (s) => `/practice-area/${s}`,
  practiceAreaCategory: (s) => `/practice-area-category/${s}`,
  blogCategory: (s) => `/blog-category/${s}`,
  partner: (s) => `/solutions/${s}`,
  person: (s) => `/blog/author/${s}`,
}

export const ROUTED_TYPES = Object.keys(ROUTES)

/** Ruta pública sin dominio y sin barra final (salvo la home "/"). */
export function pathFor(doc: {_type: string; slug?: {current?: string} | string; language?: string}): string | null {
  const slug = typeof doc.slug === 'string' ? doc.slug : doc.slug?.current
  const route = ROUTES[doc._type]
  if (!slug || !route) return null
  const prefix = LANGUAGE_PREFIX[doc.language || 'en'] ?? ''
  const path = `${prefix}${route(slug)}`
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

export const urlFor = (doc: Parameters<typeof pathFor>[0]) => {
  const p = pathFor(doc)
  return p ? `${SITE_URL}${p === '/' ? '' : p}` : null
}
