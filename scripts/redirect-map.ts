/**
 * Mapa de redirecciones: URL del sitio actual (legacyUrl) → URL nueva (slug + tipo + idioma).
 *
 *   npm run redirects:map                 → seed/redirect-map.csv + seed/redirects.ndjson
 *   npm run redirects:map -- --check-live → además pide cada URL antigua a doctums.com y anota el código HTTP
 *
 * - redirect-map.csv: una fila por documento, para revisar con marketing.
 * - redirects.ndjson: documentos `redirect` (301) solo para las URLs que cambian. No se importa solo:
 *     npx sanity dataset import seed/redirects.ndjson production --missing
 */
import {getCliClient} from 'sanity/cli'
import {writeFileSync, mkdirSync} from 'node:fs'
import {pathFor, ROUTED_TYPES, SITE_URL} from '../lib/routes'

const client = getCliClient({apiVersion: '2024-10-01'})
const checkLive = process.argv.includes('--check-live')

type Row = {_id: string; _type: string; title?: string; language?: string; slug?: string; legacyUrl?: string; noIndex?: boolean; hasLandingPage?: boolean}

const docs: Row[] = await client.fetch(
  `*[_type in $types && !(_id in path("drafts.**")) && !(_id in path("versions.**"))]{
    _id, _type, language, legacyUrl, hasLandingPage,
    "title": coalesce(title, name, institution),
    "slug": slug.current,
    "noIndex": seo.index == false
  } | order(_type asc, legacyUrl asc)`,
  {types: ROUTED_TYPES},
)
const existingRedirects: {source: string; destination: string}[] = await client.fetch(`*[_type == "redirect" && !(_id in path("drafts.**"))]{source, destination}`)
const existingBySource = new Map(existingRedirects.map((r) => [r.source, r.destination]))

const norm = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p).toLowerCase()

const legacyCount = new Map<string, number>()
docs.forEach((d) => d.legacyUrl && legacyCount.set(norm(d.legacyUrl), (legacyCount.get(norm(d.legacyUrl)) || 0) + 1))

const rows = docs
  // partners sin página propia no tienen URL
  .filter((d) => d._type !== 'partner' || d.hasLandingPage || d.legacyUrl)
  .map((d) => {
    const newPath = pathFor({_type: d._type, slug: d.slug, language: d.language})
    const old = d.legacyUrl ? norm(d.legacyUrl) : ''
    let status: string
    if (!newPath) status = 'SIN SLUG'
    else if (!old) status = 'nueva (sin URL antigua)'
    else if ((legacyCount.get(old) || 0) > 1) status = 'URL ANTIGUA DUPLICADA'
    else if (old === norm(newPath)) status = 'igual'
    else if (existingBySource.get(old) === newPath) status = '301 (ya existe)'
    else status = '301'
    return {...d, newPath: newPath || '', old, status, live: ''}
  })

if (checkLive) {
  const targets = rows.filter((r) => r.old)
  let i = 0
  const worker = async () => {
    while (i < targets.length) {
      const r = targets[i++]
      try {
        const res = await fetch(`${SITE_URL}${r.old === '/' ? '' : r.old}`, {method: 'HEAD', redirect: 'manual'})
        r.live = String(res.status)
      } catch (e) {
        r.live = 'error'
      }
    }
  }
  await Promise.all(Array.from({length: 5}, worker))
}

const csv = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
const header = ['estado', 'url_antigua', 'url_nueva', 'tipo', 'idioma', 'titulo', 'noindex', ...(checkLive ? ['http_url_antigua'] : []), 'id']
const lines = [header.join(',')].concat(
  rows.map((r) =>
    [r.status, r.old, r.newPath, r._type, r.language || '', r.title, r.noIndex ? 'sí' : '', ...(checkLive ? [r.live] : []), r._id].map(csv).join(','),
  ),
)
mkdirSync('seed', {recursive: true})
writeFileSync('seed/redirect-map.csv', lines.join('\n') + '\n')

const toCreate = rows.filter((r) => r.status === '301')
writeFileSync(
  'seed/redirects.ndjson',
  toCreate
    .map((r) =>
      JSON.stringify({
        _id: `redirect-${r.old.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'home'}`.slice(0, 120),
        _type: 'redirect',
        source: r.old,
        destination: r.newPath,
        permanent: true,
        note: `Generado desde legacyUrl de ${r._id}`,
      }),
    )
    .join('\n') + (toCreate.length ? '\n' : ''),
)

const by = (s: string) => rows.filter((r) => r.status === s).length
console.log(`✔ ${rows.length} documentos → seed/redirect-map.csv`)
console.log(`  igual: ${by('igual')} · 301 nuevas: ${by('301')} · 301 ya creadas: ${by('301 (ya existe)')} · nuevas sin URL antigua: ${by('nueva (sin URL antigua)')}`)
if (by('URL ANTIGUA DUPLICADA')) console.log(`⚠ ${by('URL ANTIGUA DUPLICADA')} documentos comparten la misma URL antigua`)
if (by('SIN SLUG')) console.log(`⚠ ${by('SIN SLUG')} documentos sin slug`)
if (checkLive) {
  const broken = rows.filter((r) => r.live && !/^(200|301|302|308)$/.test(r.live))
  console.log(`  URLs antiguas que no responden 200/30x: ${broken.length}`)
}
console.log(`→ ${toCreate.length} redirecciones 301 en seed/redirects.ndjson`)
