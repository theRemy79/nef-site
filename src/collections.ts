import { articleAuthor, articleBody, articleHeroFields, articleSort, prepareArticle } from './lib/article-editorial'
import { admin, adminField, isAdmin, isStaff } from './lib/ad-access'
import { mediaChanging, mediaChanged, mediaDeleting, destinationChanging } from './lib/ad-cms'
import { videoURL } from './lib/video'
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
  admin: { description: 'Optional search and sharing overrides for this page. Leave blank to use the page defaults.' },
  name: 'seo',
  type: 'group',
  fields: [
    text('title'), { name: 'description', type: 'textarea' }, text('keywords'), text('canonical'),
    text('robots'), text('socialTitle'), { name: 'socialDescription', type: 'textarea' },
    text('socialImage'), text('twitterTitle'), { name: 'twitterDescription', type: 'textarea' },
    text('twitterImage'), text('breadcrumbTitle'),
  ],
}
const contentPath: Field = { name: 'path', type: 'text', required: true, unique: true, validate: (value: unknown) =>
  typeof value === 'string' && /^\/(?:(?:[a-z0-9-]|%[a-f0-9]{2})+\/)+$/.test(value) || 'Enter a path such as /destinations/maine/belfast/' }

const common: Field[] = [
  { name: 'title', type: 'text', required: true },
  contentPath,
  { name: 'status', type: 'select', options: ['draft', 'published'], defaultValue: 'draft', index: true, required: true },
  { name: 'summary', type: 'textarea' },
  { name: 'body', type: 'richText' },
  { name: 'cover', type: 'upload', relationTo: 'media' },
  { name: 'coverPath', type: 'text', admin: { description: 'Image from the magazine archive.' } },
  { name: 'publishedAt', type: 'date', index: true },
  { name: 'legacyID', type: 'number', unique: true, admin: { readOnly: true } },
  seo,
]

const editorialHelp: Record<string, string> = {
  "title": "Headline on the page and title on story, destination, or episode cards.",
  "path": "The public URL path. Keep established paths stable so existing links continue to work.",
  "status": "Controls public visibility. Draft is for staff review and Published makes the record public.",
  "summary": "Short description used on cards and as the fallback description where the page supports it.",
  "body": "Formatted page content, including links, headings, and inline media.",
  "cover": "Media image used on the page and cards. Takes priority over the imported cover path.",
  "coverPath": "Fallback for imported images. Choose a Media cover for new content.",
  "publishedAt": "Date used to sort public content by recency.",
  "legacyID": "Original WordPress record ID used during import and reconciliation.",
  "coverCaption": "Caption accompanying the article cover.",
  "state": "State shown on the destination and on linked story cards.",
  "latitude": "Latitude in decimal degrees. Enter both coordinates to match nearby My Northeast Guide listings.",
  "longitude": "Longitude in decimal degrees. Enter both coordinates to match nearby My Northeast Guide listings.",
  "season": "Season number used to sort episodes and shown on episode cards.",
  "episode": "Episode number used to order episodes and shown on Watch cards.",
  "archivePublication": "Original magazine name shown in the source note when Archive Issue is set.",
  "archiveIssue": "Original issue shown near the byline and in the source note.",
  "archiveCredit": "Original writer credit shown in the article byline.",
  "archivePhotography": "Original photographer credit shown on the article.",
  "archiveExcerpt": "Changes the source note to say this was adapted from an excerpt.",
  "category": "Controls the topic label and Saltwater or Freshwater index placement. Use a supported topic key.",
  "featured": "Makes the story eligible for the homepage lead position.",
  "seo.title": "Browser tab and search title. Defaults to the page title.",
  "seo.description": "Suggested search snippet. Defaults to the page description.",
  "seo.canonical": "Preferred public URL for search engines. Leave blank to use this page’s URL.",
  "seo.robots": "Optional search instructions. Use noindex to prevent indexing or nofollow to discourage following links.",
  "seo.socialTitle": "Title shown when this page is shared through Open Graph.",
  "seo.socialDescription": "Description shown in Open Graph link previews.",
  "seo.socialImage": "Image URL for Open Graph sharing. Defaults to the cover or site image.",
  "seo.twitterTitle": "Optional X / Twitter share title. Defaults to the Open Graph title.",
  "seo.twitterDescription": "Optional X / Twitter share description. Defaults to the Open Graph description.",
  "seo.twitterImage": "Optional X / Twitter share image URL. Defaults to the Open Graph image.",
}
const hiddenEditorialFields: Record<string, string[]> = {
  all: ['seo.keywords', 'seo.breadcrumbTitle', 'sourceKey'],
  articles: ['topics'],
  episodes: ['destination', 'body', 'cover', 'coverPath', 'publishedAt'],
  destinations: ['summary', 'body', 'cover', 'coverPath', 'publishedAt', 'sections'],
}

function withEditorialHelp(fields: Field[], collection: string, parent = ''): Field[] {
  return fields.map((field) => {
    if (!('name' in field)) return field
    const key = parent ? `${parent}.${field.name}` : field.name
    if (hiddenEditorialFields.all.includes(key) || hiddenEditorialFields[collection]?.includes(key)) {
      return { ...field, admin: { ...field.admin, hidden: true } } as Field
    }
    const existingDescription = field.admin && 'description' in field.admin ? field.admin.description : undefined
    const description = editorialHelp[key] || existingDescription
    const admin = description ? { ...field.admin, description } : field.admin
    return ('fields' in field
      ? { ...field, admin, fields: withEditorialHelp(field.fields, collection, key) }
      : { ...field, admin }) as Field
  })
}

function editorial(slug: string, fields: Field[]): CollectionConfig {
  const path: Field = {
    name: 'path', type: 'text', required: true, unique: true,
    validate: (value: unknown) => typeof value === 'string' && /^\/watch\/[a-z0-9-]+\/$/.test(value)
      || 'Enter an episode path such as /watch/boston-harbor/',
  }
  const base = slug === 'episodes' ? common.map(field => field === contentPath ? path : field) : common
  const config: CollectionConfig = {
    slug, access: editorialAccess,
    admin: { useAsTitle: 'title', preview: (doc) => `/preview/${slug}/${doc.id}/` },
    fields: withEditorialHelp([...base, ...fields], slug),
  }
  if (slug !== 'articles') return config

  return {
    ...config, defaultSort: articleSort, hooks: { beforeChange: [prepareArticle] },
    admin: { ...config.admin, defaultColumns: ['title', 'status', 'publishedAt'] },
    fields: [
      ...config.fields.flatMap((field): Field[] => {
        if (!('name' in field)) return [field]
        if (field.name === 'body') return [{ ...articleBody, admin: field.admin } as Field]
        if (field.name === 'cover') return [{
          name: 'cover', type: 'upload', relationTo: 'media', label: 'Hero / card image',
          admin: { className: 'article-cover-field', description: 'Required to publish. Existing archive images can supply the card image.' },
        }, ...articleHeroFields]
        if (field.name === 'publishedAt') return [{
          ...field, label: 'Article date',
          admin: { description: 'Controls article order. Defaults to first publication and stays the same when you edit.' },
        } as Field]
        return [field]
      }),
      articleAuthor,
    ],
  }
}

export const collections: CollectionConfig[] = [
  { slug: 'users',
    auth: {
      forgotPassword: {
        expiration: 3600000,
        minRequestInterval: 60000,
        generateEmailSubject: () => 'Reset your New England Fishing password',
      },
    },
    access: { create: admin, delete: admin, read: ({ req }) => isAdmin(req) || (req.user ? { id: { equals: req.user.id } } : false),
      update: ({ req }) => isAdmin(req) || (req.user ? { id: { equals: req.user.id } } : false) },
    fields: [
      { name: 'bylineName', type: 'text', label: 'Public byline name',
        admin: { description: 'Displayed on articles credited to your account.' } },
      { name: 'authorImage', type: 'upload', relationTo: 'media',
        admin: { description: 'Optional public portrait displayed beside your byline.' } },
      { name: 'role', type: 'select', required: true, defaultValue: 'editor', options: ['admin', 'editor'],
      admin: { description: 'Controls access to the editor or to full site administration.' },
      saveToJWT: true, access: { create: adminField, update: adminField },
      hooks: { beforeChange: [async ({ value, operation, req }) => operation === 'create' && !req.user &&
        await req.payload.count({ collection: 'users', overrideAccess: true, req }).then(result => result.totalDocs === 0) ? 'admin' : value] } }],
  },
  { slug: 'media', admin: { components: { beforeListTable: ['@/components/MediaLibraryView#MediaLibraryView'] } }, access: { create: signedIn, update: signedIn, delete: signedIn, read: () => true },
    upload: { mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] }, fields: [{ ...text('alt'), admin: { description: 'Accessible description of what the image shows.' } } as Field, { name: 'rightsConfirmed', type: 'checkbox', defaultValue: false, admin: { description: 'Confirm that this image is cleared for its intended use. Required for advertising creative.' } }],
    hooks: { beforeChange: [mediaChanging], afterChange: [mediaChanged], beforeDelete: [mediaDeleting] } },
  editorial('articles', [
    contentDestination,
    { name: 'coverCaption', type: 'textarea', admin: { description: 'Caption and attribution for the imported cover photo.' } },
    { name: 'topics', type: 'array', fields: [text('label'), text('slug')] },
    text('archivePublication'),
    text('archiveIssue'),
    { name: 'archiveCredit', type: 'text', label: 'Archive author' },
    { name: 'archivePhotography', type: 'text', label: 'Archive photography' },
    { name: 'archiveExcerpt', type: 'checkbox', defaultValue: false },
    text('category'),
    { name: 'featured', type: 'checkbox', defaultValue: false },
  ]),
  editorial('episodes', [
    contentDestination,
    { name: 'sourceKey', type: 'text', admin: { readOnly: true } },
    { name: 'videoURL', label: 'YouTube video', type: 'text', required: true,
      admin: { description: 'Enter the 11-character YouTube video ID or a YouTube watch link.' },
      validate: (value: unknown) => typeof value === 'string' && Boolean(videoURL(value)) || 'Enter a valid YouTube video link or ID.' },
    { name: 'season', type: 'number', min: 1 },
    { name: 'episode', type: 'number', min: 1 },
  ]),
  { ...editorial('destinations', [
    { name: 'state', type: 'text', required: true }, { name: 'latitude', type: 'number', min: -90, max: 90 },
    { name: 'longitude', type: 'number', min: -180, max: 180 },
    { name: 'sections', type: 'array', fields: [text('heading'), { name: 'body', type: 'richText' }] },
  ]), hooks: { beforeChange: [destinationChanging] } },
]
