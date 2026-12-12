import { addDays } from './seed-ads.mts'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { archive, articlePath, destinationPath, locations } from '../content/archive'
import { archiveBody } from './lexical.mts'
import { seedAds } from './seed-ads.mts'
import episodes from '../content/episodes.json'

const payload = await getPayload({ config })

try {
  const ids = new Map<string, number | string>()
  for (const location of Object.values(locations)) {
    const [title, state, , latitude, longitude] = location
    const path = destinationPath(location)
    const existing = await payload.find({ collection: 'destinations', where: { path: { equals: path } }, limit: 1 })
    const doc = existing.docs[0] || await payload.create({
      collection: 'destinations', data: { title, state, path, latitude, longitude, status: 'published' },
    })
    ids.set(path, doc.id)
  }

  for (const entry of archive) {
    const path = articlePath(entry.slug)
    const existing = await payload.count({ collection: 'articles', where: { path: { equals: path } } })
    if (existing.totalDocs) continue
    const year = Number(entry.issue.match(/\d{4}/)?.[0])
    const month = entry.issue.startsWith('Fall') ? 8 : entry.issue.startsWith('Spring') ? 3 : 0
    await payload.create({
      collection: 'articles',
      data: {
        title: entry.title, path, summary: entry.summary, status: 'published', category: entry.category,
        publishedAt: new Date(Date.UTC(year, month, 1)).toISOString(),
        archivePublication: entry.publication, archiveIssue: entry.issue, archiveCredit: entry.credit, archiveExcerpt: entry.excerpt || false,
        archivePhotography: entry.photography,
        coverPath: entry.image ? `/archive/${entry.image}.webp` : "/network/fishing-water.jpg",
        hideHeroImage: !entry.image,
        coverCaption: entry.image ? (entry.photoCredit ? `Photo by ${entry.photoCredit}.` : `Photo from the ${entry.publication || 'New England Boating'} archive.`) : undefined,
        featured: entry === archive[0],
        destination: entry.location ? ids.get(destinationPath(locations[entry.location])) : undefined,
        body: archiveBody(entry.body),
      },
    })
  }

  for (const episode of episodes) {
    const existing = await payload.count({ collection: 'episodes', where: { path: { equals: episode.path } } })
    if (!existing.totalDocs) {
      await payload.create({ collection: 'episodes', data: { ...episode, status: 'published' } })
    }
  }

  const today = new Date().toISOString().slice(0, 10)
  const destination = ids.get(destinationPath(locations.moosehead))
  await seedAds(payload, addDays(today, -1), addDays(today, 179), destination)
  console.log(`Seeded ${archive.length} archive stories, ${ids.size} locations and ${episodes.length} Fishing TV episodes.`)
} finally {
  await payload.destroy()
}
process.exit(0)
