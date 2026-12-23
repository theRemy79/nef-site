import AdSlot from "@/components/AdSlot"
import EpisodeDetail from "@/components/EpisodeDetail";
import type { Metadata } from 'next'
import Link from 'next/link'
import Script from 'next/script'
import { notFound } from 'next/navigation'
import { fishingMetadata, fishingSiteOrigin } from '@/lib/seo'
import { EpisodeGrid } from '@/components/FishingTV'
import { episodeTitle, fishingTV, publishedEpisodes } from '@/lib/fishing-tv'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ episode?: string[] }>
  searchParams: Promise<{ season?: string }>
}

const episodePath = (parts: string[]) => `/watch/${parts.join('/')}/`

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { episode = [] } = await params
  const siteOrigin = await fishingSiteOrigin()
  if (!episode.length) return fishingMetadata({
    path: '/watch/', title: fishingTV.title, description: fishingTV.description, image: fishingTV.image,
  }, null, siteOrigin)
  const path = episodePath(episode)
  const match = (await publishedEpisodes()).find(item => item.path === path)
  return match ? fishingMetadata({
    path, title: `${episodeTitle(match)} | Fishing TV`,
    description: match.summary || fishingTV.description, image: fishingTV.image,
  }, match.seo, siteOrigin) : {}
}

export default async function Watch({ params, searchParams }: Props) {
  const [{ episode = [] }, { season: selected }, episodes] = await Promise.all([params, searchParams, publishedEpisodes()])
  if (episode.length) {
    const current = episodes.find(item => item.path === episodePath(episode))
    if (!current) notFound()
    return <EpisodeDetail current={current} episodes={episodes} />
  }
  const seasons = [...new Set(episodes.flatMap(item => item.season ? [item.season] : []))]
  const season = seasons.find(item => String(item) === selected) ?? seasons[0]
  const current = season ? episodes.filter(item => item.season === season) : episodes
  const extras = season ? episodes.filter(item => !item.season) : []
  return <>
    <Script src="/broadcast-partners.js" />
    <section className="split-hero watch-hero">
      <div className="split-copy">
        <h1>{fishingTV.title}</h1><p>{fishingTV.description}</p>
        {episodes.length > 0 && <a className="primary" href="#episodes">Browse the episodes</a>}
      </div>
      <figure><img src={fishingTV.image} alt="" fetchPriority="high" /></figure>
    </section>
    <div className="shell"><AdSlot placementKey="watch-middle" /></div>
    <section className="shell section watch-library" id="episodes">
      <div className="section-heading">
        <h2>{season ? `Season ${season}` : 'Episodes'}</h2>
        {current.length > 0 && <span>{current.length} {current.length === 1 ? 'episode' : 'episodes'}</span>}
      </div>
      {seasons.length > 1 && <nav className="season-nav" aria-label="Seasons">
        {seasons.map(item => <Link key={item} href={`/watch/?season=${item}#episodes`}
          aria-current={item === season ? 'page' : undefined}>Season {item}</Link>)}
      </nav>}
      {current.length ? <EpisodeGrid episodes={current} /> : <p>No episodes are available yet.</p>}
      {extras.length > 0 && <section className="fishing-section">
        <h2>More episodes</h2><EpisodeGrid episodes={extras} />
      </section>}
    </section>
  </>
}
