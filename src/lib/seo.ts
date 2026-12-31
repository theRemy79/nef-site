import { getCloudflareContext } from '@opennextjs/cloudflare'
import type { Metadata } from 'next'

export type SEOOverrides = {
  title?: string | null
  description?: string | null
  canonical?: string | null
  robots?: string | null
  socialTitle?: string | null
  socialDescription?: string | null
  socialImage?: string | null
  twitterTitle?: string | null
  twitterDescription?: string | null
  twitterImage?: string | null
}

type PageDefaults = {
  path: string
  title: string
  description?: string | null
  image?: string
  article?: boolean
}

const siteName = 'New England Fishing'
const defaultOrigin = 'https://fishing.northeastmediagroup.com'

function webURL(value: string | null | undefined, base: string) {
  const input = value?.trim()
  if (!input || !/^(https?:\/\/|\/(?!\/))/i.test(input)) return undefined
  try {
    const url = new URL(input, base)
    if (['http:', 'https:'].includes(url.protocol) && !url.username && !url.password) return url.href
  } catch {}
}

export function fishingMetadata(page: PageDefaults, seo: SEOOverrides | null | undefined, origin: string): Metadata {
  const title = seo?.title?.trim() || page.title
  const description = seo?.description?.trim() || page.description || undefined
  const canonical = webURL(seo?.canonical, origin) ?? new URL(page.path, origin).href
  const socialTitle = seo?.socialTitle?.trim() || title
  const socialDescription = seo?.socialDescription?.trim() || description
  const image = webURL(seo?.socialImage, origin) ?? webURL(page.image, origin) ?? new URL('/network/fishing-water.jpg', origin).href
  const directives = seo?.robots?.toLowerCase().split(/[\s,]+/) ?? []
  const noindex = directives.includes('noindex') || directives.includes('none')
  const nofollow = directives.includes('nofollow') || directives.includes('none')

  return {
    title: title === siteName ? { absolute: title } : title,
    description,
    alternates: { canonical },
    ...(noindex || nofollow ? { robots: { index: !noindex, follow: !nofollow } } : {}),
    openGraph: { type: page.article ? 'article' : 'website', siteName, url: canonical, title: socialTitle, description: socialDescription, images: [image] },
    twitter: {
      card: 'summary_large_image',
      title: seo?.twitterTitle?.trim() || socialTitle,
      description: seo?.twitterDescription?.trim() || socialDescription,
      images: [webURL(seo?.twitterImage, origin) ?? image],
    },
  }
}

export async function fishingSiteOrigin() {
  let configured: string | undefined
  try {
    const { env } = await getCloudflareContext({ async: true })
    configured = (env as { SITE_URL?: string }).SITE_URL
  } catch {}
  const url = webURL(configured || process.env.SITE_URL, defaultOrigin)
  return url ? new URL(url).origin : defaultOrigin
}
