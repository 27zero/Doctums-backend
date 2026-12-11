import {defineField, defineType} from 'sanity'

// Texto alternativo obligatorio en todas las imágenes (solo se exige si hay imagen cargada)
export const altField = defineField({
  name: 'alt',
  title: 'Texto alternativo',
  type: 'string',
  description: 'Describe la imagen para lectores de pantalla y buscadores. Obligatorio.',
  validation: (r) =>
    r.custom((alt: string | undefined, ctx) => ((ctx.parent as any)?.asset && !alt?.trim() ? 'El texto alternativo es obligatorio' : true)),
})

export const imageWithAlt = defineType({
  name: 'imageWithAlt',
  title: 'Imagen',
  type: 'image',
  options: {hotspot: true},
  fields: [altField, defineField({name: 'caption', title: 'Pie de foto', type: 'string'})],
})
