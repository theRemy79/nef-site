import type { Payload } from 'payload'
import sharp from 'sharp'
import { localHost } from '../src/lib/ad-engine'

const banner = '970 × 90'
const mobile = '320 × 100'
const placements = [
  ['home-leaderboard', 'Home leaderboard', 'leaderboard', banner, mobile],
  ['home-middle', 'Home editorial banner', 'leaderboard', banner, mobile],
  ['directory-leaderboard', 'Story indexes leaderboard', 'leaderboard', banner, mobile],
  ['directory-infeed', 'Story indexes in-feed card', 'infeed', '970 × 400', '320 × 250'],
  ['directory-footer', 'Story indexes footer banner', 'leaderboard', banner, mobile],
  ['listing-sidebar', 'Guide and story sidebar', 'rectangle', '300 × 250', '300 × 250'],
  ['editorial-leaderboard', 'Story leaderboard', 'leaderboard', banner, mobile],
  ['watch-middle', 'Watch banner', 'leaderboard', banner, mobile],
  ['partners-middle', 'Partners banner', 'leaderboard', banner, mobile],
  ['demo-leaderboard', 'Demo lab banner', 'leaderboard', banner, mobile],
  ['destination-masthead', 'Destination takeover masthead', 'masthead', '970 × 250', mobile],
  ['destination-left', 'Destination left rail', 'rail', '160 × 600', mobile],
  ['destination-right', 'Destination right rail', 'rail', '160 × 600', mobile],
  ['destination-middle', 'Destination editorial banner', 'leaderboard', banner, mobile],
] as const

export function addDays(date: string, days: number) {
  return new Date(Date.parse(date) + days * 86400000).toISOString()
}

async function creative(payload: Payload, slug: string, brand: string, dimensions: string) {
  const [width, height] = dimensions.split(' × ').map(Number)
  const filename = `${slug}-${width}x${height}.webp`
  const existing = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1 })
  if (existing.docs[0]) return existing.docs[0].id

  const rail = width < 200
  const font = rail ? 17 : Math.min(width / 13, height * 0.36)
  const lines = rail ? brand.split(' ') : [brand]
  const heading = lines.map((line, index) => `<text x="${width * 0.07}" y="${height * 0.56 + index * font * 1.3}" font-size="${font}">${line}</text>`).join('')
  const color = slug === 'alder-reach' ? '#0a544e' : '#1b394c'
  const artwork = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect width="100%" height="100%" fill="${color}"/>
    <path d="M0 ${height} Q${width * .42} ${height * .54} ${width} ${height * .77} V${height} Z" fill="#e6c58d" opacity=".28"/>
    <g fill="#fff" font-family="DejaVu Sans, sans-serif" font-weight="700">${heading}
    <text x="${width * 0.07}" y="${height * .25}" font-size="${rail ? 10 : 11}" letter-spacing="1">MOCK AD</text></g>
  </svg>`)
  const data = await sharp(artwork).webp({ quality: 88 }).toBuffer()
  const media = await payload.create({
    collection: 'media',
    data: { alt: `Mock advertisement for ${brand}`, rightsConfirmed: true },
    file: { name: filename, data, mimetype: 'image/webp', size: data.length },
  })
  return media.id
}

export async function seedAds(payload: Payload, startsAt: string, endsAt: string, destination?: number | string) {
  const ids = new Map()
  for (const [key, name, format, desktopSize, mobileSize] of placements) {
    const existing = await payload.find({ collection: 'placements', where: { key: { equals: key } }, limit: 1 })
    const doc = existing.docs[0] || await payload.create({
      collection: 'placements', data: { key, name, format, desktopSize, mobileSize, active: true },
    })
    ids.set(key, doc.id)
  }

  const site = payload.config.serverURL
  if (!localHost(site) && !payload.config.custom?.demoAds) return
  for (const [slug, brand, takeover] of [
    ['alder-reach', 'Alder Reach Tackle', false],
    ['pine-eddy', 'Pine Eddy Outfitters', true],
  ] as const) {
    const name = `${brand} mock preview`
    const existing = await payload.count({ collection: 'campaigns', where: { and: [{ name: { equals: name } }, { endsAt: { greater_than: new Date().toISOString() } }] } })
    if (existing.totalDocs || (takeover && !destination)) continue

    const result = await payload.find({ collection: 'advertisers', where: { and: [{ name: { equals: brand } }, { demo: { equals: true } }] }, limit: 1 })
    const advertiser = result.docs[0] || await payload.create({ collection: 'advertisers', data: { name: brand, active: true, demo: true } })
    const allocations = []
    for (const [key, , , desktopSize, mobileSize] of placements) {
      if (key.startsWith('destination-') !== takeover) continue
      allocations.push({
        placement: ids.get(key), share: 100,
        desktopCreative: await creative(payload, slug, brand, desktopSize),
        mobileCreative: await creative(payload, slug, brand, mobileSize),
      })
    }
    await payload.create({ collection: 'campaigns', data: {
      name, advertiser: advertiser.id, demo: true, creativeApproved: true,
      status: 'approved', businessName: brand, contactEmail: 'preview@example.com',
      request: 'Fictional advertiser for the NEF placement preview.',
      startsAt, endsAt, allocations,
      clickURL: new URL(takeover ? '/destinations/maine/moosehead-lake/' : '/archive/', site).href,
      destination: takeover ? destination : undefined,
      packageType: takeover ? 'takeover' : 'display',
      deliveryModel: takeover ? 'exclusive' : 'shared',
    } })
  }
  const settings = await payload.findGlobal({ slug: 'site-settings' })
  if (!settings.showDesignExamples && !settings.updatedAt) {
    await payload.updateGlobal({ slug: 'site-settings', data: { showDesignExamples: true } })
  }
}
