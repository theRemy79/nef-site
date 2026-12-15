import { lexicalEditor, UploadFeature } from '@payloadcms/richtext-lexical'
import { ValidationError, type CollectionBeforeChangeHook, type Field } from 'payload'

export const articleSort = ['-publishedAt', '-createdAt', '-id']

export function legacyArticleCover(value: unknown): value is string {
  return typeof value === 'string' && /^\/archive\/[a-z0-9-]+\.webp$|^\/network\/fishing-water\.jpg$/.test(value)
}

export const articleAuthor: Field = {
  name: 'authorAccount', type: 'relationship', relationTo: 'users',
  access: { read: ({ req }) => ['admin', 'editor'].includes(req.user?.role ?? '') },
  filterOptions: { bylineName: { exists: true } },
  admin: { description: 'Select the contributor’s editor account to use its public byline and portrait. Configure your own name and image in Account.' },
}

export const articleHeroFields: Field[] = [
  {
    name: 'hideHeroImage', type: 'checkbox', label: 'Hide hero image on the article page',
    defaultValue: false,
    admin: { description: 'Keeps the image on cards and hides it on the article and in Preview.' },
  },
  {
    name: 'coverFit', type: 'select', label: 'Hero image fit', defaultValue: 'cover',
    options: [{ label: 'Fill frame (crop if needed)', value: 'cover' }, { label: 'Full image (original proportions)', value: 'contain' }],
    admin: {
      condition: (data) => !data.hideHeroImage,
      description: 'Full image keeps the original proportions and shows the fishing blueprint around the photo. Fill frame crops as needed. Check the result in Preview.',
    },
  },
]

export const articleBody: Field = {
  name: 'body', type: 'richText',
  editor: lexicalEditor({
    features: ({ defaultFeatures }) => [
      ...defaultFeatures.filter(feature => feature.key !== 'upload'),
      UploadFeature({
        collections: {
          media: {
            fields: [
              {
                name: 'alignment', label: 'Image placement', type: 'select', defaultValue: 'center',
                options: [
                  { label: 'Centered', value: 'center' },
                  { label: 'Left, with text wrapping', value: 'left' },
                  { label: 'Right, with text wrapping', value: 'right' },
                ],
              },
              { name: 'caption', type: 'text' },
            ],
          },
        },
      }),
    ],
  }),
}

export const prepareArticle: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  if ((data.status ?? originalDoc?.status) !== 'published') return data

  const cover = data.cover === undefined ? originalDoc?.cover : data.cover
  const coverPath = data.coverPath === undefined ? originalDoc?.coverPath : data.coverPath
  if (!cover && !legacyArticleCover(coverPath)) {
    throw new ValidationError({ errors: [{ path: 'cover', message: 'Select a hero / card image before publishing.' }] })
  }

  if (!data.publishedAt) {
    data.publishedAt = originalDoc?.publishedAt ||
      (originalDoc?.status === 'published' ? originalDoc.createdAt : new Date().toISOString())
  }
  return data
}
