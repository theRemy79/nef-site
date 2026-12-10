import Link from "next/link";
import { EpisodeGrid, EpisodePlayer } from "@/components/FishingTV";
import { episodeLabel, episodeTitle, fishingTV, type Episode } from "@/lib/fishing-tv";

export default function EpisodeDetail({ current, episodes }: { current: Episode; episodes: Episode[] }) {
    const label = episodeLabel(current)
    const related = episodes.filter(item => item.path !== current.path && item.season === current.season).slice(0, 3)
    return <>
      <header className="shell fishing-intro">
        <Link className="eyebrow" href={current.season ? `/watch/?season=${current.season}#episodes` : '/watch/'}>{fishingTV.title}</Link>
        <h1>{episodeTitle(current)}</h1>
        {label && <p className="fishing-byline">{label}</p>}
        {current.summary && <p className="fishing-dek">{current.summary}</p>}
      </header>
      <section className="shell fishing-tv-player" aria-label="Episode video">
        <EpisodePlayer episode={current} eager />
      </section>
      {related.length > 0 && <section className="shell fishing-section">
        <div className="fishing-heading">
          <h2>More episodes</h2><Link href="/watch/">Browse all episodes</Link>
        </div>
        <EpisodeGrid episodes={related} />
      </section>}
    </>
  }
