import Link from 'next/link'
import { episodeLabel, episodeTitle, type Episode } from '@/lib/fishing-tv'
import { videoURL } from '@/lib/video'

export function EpisodePlayer({ episode, eager = false }: { episode: Episode; eager?: boolean }) {
  const url = videoURL(episode.videoURL)
  return url && <iframe src={url} title={episodeTitle(episode)} loading={eager ? 'eager' : 'lazy'}
    allowFullScreen allow="encrypted-media; picture-in-picture; fullscreen"
    referrerPolicy="strict-origin-when-cross-origin" />
}

export function EpisodeGrid({ episodes }: { episodes: Episode[] }) {
  return <div className="episode-grid">{episodes.map(episode => {
    const label = episodeLabel(episode)
    return <article className="episode-card" key={episode.path}>
      <EpisodePlayer episode={episode} />
      <div className="card-text">
        {label && <span className="eyebrow">{label}</span>}
        <h3><Link href={episode.path}>{episodeTitle(episode)}</Link></h3>
        {episode.summary && <p>{episode.summary}</p>}
      </div>
    </article>
  })}</div>
}
