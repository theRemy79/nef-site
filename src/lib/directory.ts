export const origin = 'https://directory-mneg.pages.dev'
export const directory = 'https://directory.mynortheastguide.com'
export const getListed = origin + '/partners/?site=fishing'


type Listing = { id: number; slug: string; name: string; summary?: string; town?: string; state?: string; placement?: string; partnerTier?: string; category?: string; image?: string; demo?: boolean; distanceMiles: number }

export async function nearby(latitude?: number, longitude?: number) {
  if (typeof latitude !== 'number' || typeof longitude !== 'number' || !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180 || (!latitude && !longitude)) return []
  const query = new URLSearchParams({ site: 'fishing', lat: String(latitude), lon: String(longitude), radius: '50', limit: '2' })
  try {
    const result = await fetch(origin + '/api/network/recommendations?' + query, {
      signal: AbortSignal.timeout(4000), next: { revalidate: 60 }, headers: { Accept: 'application/json' },
    })
    if (!result.ok) return []
    const feed = await result.json()
    if (feed.source !== 'directory-mneg' || feed.site !== 'fishing' || !Array.isArray(feed.docs)) return []
    const seen = new Set<number>()
    return (feed.docs as Listing[]).filter(doc => {
      if (!doc || doc.demo === true || !Number.isSafeInteger(doc.id) || seen.has(doc.id) ||
        !/^[a-z0-9-]+$/.test(doc.slug) || typeof doc.name !== 'string' ||
        !Number.isFinite(doc.distanceMiles) || doc.distanceMiles < 0) return false
      seen.add(doc.id)
      return true
    }).slice(0, 2).map(doc => {
      let image: string | undefined
      if (typeof doc.image === 'string') {
        try {
          const candidate = new URL(doc.image, origin)
          if (candidate.protocol === 'https:' && !candidate.username && !candidate.password) image = candidate.href
        } catch {}
      }
      return { ...doc, image, href: origin + '/places/' + doc.slug + '/' }
    })
  } catch {
    return []
  }
}
