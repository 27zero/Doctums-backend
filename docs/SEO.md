# SEO editable por marketing

Objetivo: que marketing edite el SEO de cada tipo de contenido (página, servicio, artículo, caso de éxito, categoría y páginas de `/latam`) sin depender de desarrollo.

## Campos y dónde están

| Requisito | Campo en Sanity | Tipos | Regla en el Studio |
|---|---|---|---|
| Slug editable | `slug` | todos | Minúsculas, sin tildes, sin barra inicial ni final. Se permiten `/` internas (ej. `advisory-services/change-management`). Único por tipo + idioma. Los slugs actuales no se tocan. |
| Título SEO | `seo.metaTitle` | todos | Máx. 60 caracteres (error). Vacío → título de la página. |
| Meta descripción | `seo.metaDescription` | todos | Máx. 155 caracteres (error). **Obligatoria en servicios** (`servicePage`). |
| Canonical | `seo.canonicalUrl` | todos | Opcional, URL absoluta. Vacío → URL propia. |
| Indexar | `seo.index` | todos | Casilla **encendida por defecto**. Apagada → `noindex` y fuera del sitemap. Vacío cuenta como encendida. |
| Imagen para redes | `seo.ogImage` + `seo.ogImage.alt` | todos | Vacía → imagen principal (`mainImage`, `cardImage`, `bannerImage`, `image`…). |
| Idioma | `language` (`en` / `es`) | page, servicePage, post, caseStudy, practiceArea, practiceAreaCategory, blogCategory, faq | Visible y de solo lectura; se fija al crear desde la lista EN o ES. |
| Versión en el otro idioma | `translation.metadata` (plugin `@sanity/document-internationalization`) | los mismos | Menú **Translations** del documento. Solo enlaza documentos del mismo tipo (página ↔ página, servicio ↔ servicio…). |
| Fechas visibles | `publishedAt` (obligatoria), `updatedAt` | post, caseStudy | `updatedAt` no puede ser anterior a `publishedAt`. |
| Autor | `authors[]` → `person` (`name`, `role`/`roleEs`, `slug`, `photo`, `bio`, `seo`) | post | Al menos un autor. El slug de la persona arma su página de autor. |
| Texto alternativo | `alt` | todas las imágenes (`imageWithAlt`, íconos, logos, imagen para redes) | Obligatorio si hay imagen cargada (error: no deja publicar). El favicon queda fuera. |
| URL del sitio actual | `legacyUrl` | page, servicePage, post, caseStudy, practiceArea, categorías, partner, person | Ruta sin dominio, empieza con `/`, sin barra final. |

Las rutas públicas de cada tipo están en `lib/routes.ts` (**confirmar con desarrollo**).

## Reglas para el frontend

```groq
// Proyección SEO con valores de respaldo
"seo": {
  "title": coalesce(seo.metaTitle, title, name, institution),
  "description": seo.metaDescription,
  "canonical": seo.canonicalUrl,            // null → construir con lib/routes.ts
  "index": seo.index != false,              // false → <meta name="robots" content="noindex">
  "ogImage": coalesce(seo.ogImage, mainImage, cardImage, bannerImage, image),
  "ogImageAlt": coalesce(seo.ogImage.alt, mainImage.alt, cardImage.alt, bannerImage.alt, image.alt)
},
"language": language,
// hreflang: versiones equivalentes en otros idiomas
"translations": *[_type == "translation.metadata" && references(^._id)][0].translations[].value->{
  _type, language, "slug": slug.current
}
```

```groq
// Sitemap: solo contenido publicado e indexable
*[_type in ["page","servicePage","post","caseStudy","practiceArea","practiceAreaCategory","blogCategory"]
  && defined(slug.current) && seo.index != false
  && !(_id in path("drafts.**")) && !(_id in path("versions.**"))]{
  _type, language, "slug": slug.current, "lastmod": coalesce(updatedAt, publishedAt, _updatedAt)
}
// + partners con hasLandingPage == true
// + autores: *[_type == "person" && count(*[_type == "post" && references(^._id)]) > 0 && seo.index != false]
```

- Artículos y casos: mostrar `publishedAt` y, si existe, `updatedAt` ("Actualizado el…"). Usar ambas en el JSON-LD (`datePublished` / `dateModified`).
- Autor en artículos: nombre, cargo (`role` o `roleEs` según idioma) y enlace a `/blog/author/<slug>`.

## Mapa de redirecciones

```bash
npm run redirects:map                  # seed/redirect-map.csv + seed/redirects.ndjson
npm run redirects:map -- --check-live  # además verifica que cada URL antigua responda en doctums.com
npx sanity dataset import seed/redirects.ndjson production --missing   # crea las 301 que falten
```

El CSV marca cada documento como `igual`, `301`, `301 (ya existe)`, `nueva (sin URL antigua)`, `URL ANTIGUA DUPLICADA` o `SIN SLUG`.

## Migrar el contenido existente

```bash
npm run migrate:seo                  # prueba, no escribe
npm run migrate:seo -- --no-dry-run  # aplica
```

Asigna `language: "en"` y `publishedAt` a los casos de éxito existentes. No cambia slugs.

## Pendientes de contenido (los marca el Studio al publicar)

- 4 títulos SEO actuales pasan de 60 caracteres: About (63), Team (62), For EdTechs (64), Blog (65).
- Ningún servicio tiene meta descripción todavía: es obligatoria, así que no se podrán volver a publicar sin ella.
- 47 imágenes importadas de Webflow no traen texto alternativo (lista en `seed/webflow-import-report.md`).
- Las fechas de Webflow no son fiables: 65 de 91 artículos tienen la misma "Published On" (2026-10-30) y "Updated On" es anterior a la publicación en 90. Hay que revisar `publishedAt` con las fechas reales y dejar `updatedAt` vacío hasta que haya una actualización real.
