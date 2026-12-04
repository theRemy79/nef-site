import { admin, adminField, isAdmin, isStaff } from './lib/ad-access'
import { mediaChanging, mediaChanged, mediaDeleting, destinationChanging } from './lib/ad-cms'
import type { CollectionConfig, Field } from 'payload'

const signedIn: NonNullable<CollectionConfig['access']>['create'] = ({ req }) => Boolean(isStaff(req))
const editorialAccess: CollectionConfig['access'] = {
  create: signedIn,
  update: signedIn,
  delete: signedIn,
  read: ({ req }) => isStaff(req) ? true : { status: { equals: 'published' } },
}

const text = (name: string): Field => ({ name, type: 'text' })
const contentDestination: Field = {
  name: 'destination', label: 'Related destination', type: 'relationship', relationTo: 'destinations',
  filterOptions: { status: { equals: 'published' } },
  admin: { description: 'Use this destination’s map location to show nearby Directory businesses.' },
}
const seo: Field = {
  name: 'seo',
  type: 'group',
  fields: [
    text('title'), { name: 'description', type: 'textarea' }, text('keywords'), text('canonical'),
    text('robots'), text('socialTitle'), { name: 'socialDescription', type: 'textarea' },
    text('socialImage'), text('twitterTitle'), { name: 'twitterDescription', type: 'textarea' },
    text('twitterImage'), text('breadcrumbTitle'),
  ],
}
const common: Field[] = [
  { name: 'title', type: 'text', required: true },
  { name: 'path', type: 'text', required: true, unique: true, validate: (value: unknown) =>
    typeof value === 'string' && /^\/(?:(?:[a-z0-9-]|%[a-f0-9]{2})+\/)+$/.test(value) || 'Enter a path such as /destinations/maine/belfast/' },
  { name: 'status', type: 'select', options: ['draft', 'published'], defaultValue: 'draft', index: true, required: true },
  { name: 'summary', type: 'textarea' },
  { name: 'body', type: 'richText' },
  { name: 'cover', type: 'upload', relationTo: 'media' },
  { name: 'coverPath', type: 'text', admin: { description: 'Image from the magazine archive.' } },
  { name: 'publishedAt', type: 'date', index: true },
  { name: 'legacyID', type: 'number', unique: true, admin: { readOnly: true } },
  seo,
]

function editorial(slug: string, fields: Field[]): CollectionConfig {
  return { slug, access: editorialAccess, admin: { useAsTitle: 'title' }, fields: [...common, ...fields] }
}

export const collections: CollectionConfig[] = [
  { slug: 'users', auth: true,
    access: { create: admin, delete: admin, read: ({ req }) => isAdmin(req) || (req.user ? { id: { equals: req.user.id } } : false),
      update: ({ req }) => isAdmin(req) || (req.user ? { id: { equals: req.user.id } } : false) },
    fields: [{ name: 'role', type: 'select', required: true, defaultValue: 'editor', options: ['admin', 'editor'],
      saveToJWT: true, access: { create: adminField, update: adminField },
      hooks: { beforeChange: [async ({ value, operation, req }) => operation === 'create' && !req.user &&
        await req.payload.count({ collection: 'users', overrideAccess: true, req }).then(result => result.totalDocs === 0) ? 'admin' : value] } }],
  },
  { slug: 'media', access: { create: signedIn, update: signedIn, delete: signedIn, read: () => true },
    upload: { mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] }, fields: [text('alt'), { name: 'rightsConfirmed', type: 'checkbox', defaultValue: false }],
    hooks: { beforeChange: [mediaChanging], afterChange: [mediaChanged], beforeDelete: [mediaDeleting] } },
  editorial('articles', [contentDestination, { name: 'coverCaption', type: 'textarea', admin: { description: 'Caption and attribution for the imported cover photo.' } }, { name: 'topics', type: 'array', fields: [text('label'), text('slug')] }, text('archivePublication'), text('archiveIssue'), text('archiveCredit'), { name: 'archiveExcerpt', type: 'checkbox', defaultValue: false }, text('category'), { name: 'featured', type: 'checkbox', defaultValue: false }]),
  { ...editorial('destinations', [
    { name: 'state', type: 'text', required: true }, { name: 'latitude', type: 'number', min: -90, max: 90 },
    { name: 'longitude', type: 'number', min: -180, max: 180 },
    { name: 'sections', type: 'array', fields: [text('heading'), { name: 'body', type: 'richText' }] },
  ]), hooks: { beforeChange: [destinationChanging] } },
]
