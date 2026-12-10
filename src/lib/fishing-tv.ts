import { cache } from 'react'
import { getPayload } from 'payload'
import config from '../payload.config'
import type { SEOOverrides } from './seo'

export const fishingTV = {
  title: 'New England Fishing TV',
  image: '/network/fishing-water.jpg',
  description: 'Head out on New England’s lakes, rivers, and saltwater with local anglers and guides.',
}

export type Episode = {
  path: string
  title: string
  videoURL: string
  season?: number | null
  episode?: number | null
  summary?: string | null
  seo?: SEOOverrides | null
}

export const publishedEpisodes = cache(async () => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'episodes',
    where: { status: { equals: 'published' } },
    sort: ['-season', 'episode', 'title'],
    pagination: false,
    depth: 0,
  })
  return docs.filter((doc): doc is typeof doc & Episode =>
    typeof doc.path === 'string' && typeof doc.title === 'string' && typeof doc.videoURL === 'string',
  )
})

export function episodeTitle(episode: Episode) {
  return episode.title.replace(/^episode\s+\d+\s*[-–:]\s*/i, '')
}

export function episodeLabel({ season, episode }: Episode) {
  return [season ? `Season ${season}` : '', episode ? `Episode ${episode}` : ''].filter(Boolean).join(' · ')
}
