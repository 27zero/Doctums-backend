import {at, defineMigration, set} from 'sanity/migrate'

// Completa en el contenido existente los campos nuevos del modelo SEO:
//  - caseStudy.language = "en" (los casos pasan a ser traducibles EN/ES)
//  - caseStudy.publishedAt desde Webflow (Published On → Created On → fecha de creación en Sanity)
//  (updatedAt no se rellena: el "Updated On" de Webflow refleja ediciones masivas del CMS, no cambios reales)
//
// No cambia slugs ni URLs.
//   Prueba (no escribe):  npx sanity migration run seo-fields
//   Aplicar:              npx sanity migration run seo-fields --no-dry-run

const toIso = (x?: string) => {
  if (!x) return undefined
  const d = new Date(String(x).replace(/\s*\(.*\)\s*$/, ''))
  return isNaN(d.getTime()) ? undefined : d.toISOString()
}

export default defineMigration({
  title: 'Campos SEO: idioma en casos de éxito y fecha de publicación',
  documentTypes: ['caseStudy'],
  migrate: {
    document(doc) {
      const d = doc as any
      const wf = d.webflow || {}
      const ops = []

      if (d._type === 'caseStudy') {
        if (!d.language) ops.push(at('language', set('en')))
        if (!d.publishedAt) {
          const published = toIso(wf.publishedOn) || toIso(wf.createdOn) || d._createdAt
          if (published) ops.push(at('publishedAt', set(published)))
        }
      }

      return ops
    },
  },
})
