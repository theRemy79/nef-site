import { articleSort } from './article-editorial'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '../payload.config'
import { topics } from '../../content/archive'
import type { SEOOverrides } from './seo'

export type Location = {
  id: number
  title: string
  path: string
  state: string
  latitude?: number
  longitude?: number
  seo?: SEOOverrides | null
}
export type Story = {
  id: number
  path: string
  title: string
  summary?: string
  category?: keyof typeof topics
  destination?: Location | number | null
  cover?: { url?: string; alt?: string } | number | null
  coverPath?: string
  coverCaption?: string
  hideHeroImage?: boolean
  coverFit?: 'cover' | 'contain' | null
  archivePublication?: string
  archiveIssue?: string
  archiveCredit?: string
  archivePhotography?: string
  archiveExcerpt?: boolean
  body?: Parameters<typeof import('@payloadcms/richtext-lexical/react').RichText>[0]['data']
  featured?: boolean
  seo?: SEOOverrides | null
}

export const placeOf = (story: Story) => typeof story.destination === 'object' && story.destination ? story.destination : undefined
export const coverOf = (story: Story) =>
  (typeof story.cover === 'object' && story.cover?.url) || story.coverPath || '/network/fishing-water.jpg'

export const published = cache(async () => {
  const payload = await getPayload({ config })
  const [articles, destinations] = await Promise.all([
    payload.find({ collection: 'articles', where: { status: { equals: 'published' } }, sort: articleSort, pagination: false, depth: 1 }),
    payload.find({ collection: 'destinations', where: { status: { equals: 'published' } }, sort: 'title', pagination: false, depth: 0 }),
  ])
  return { stories: articles.docs as Story[], locations: destinations.docs as Location[] }
})
