import ArticlePhoto from '@/components/ArticlePhoto'
import { articleByline } from '@/lib/article-byline'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cloneElement, isValidElement } from 'react'
import { RichText } from '@payloadcms/richtext-lexical/react'
import AdSlot from '@/components/AdSlot'
import AdTakeover from '@/components/AdTakeover'
import DirectoryCard from '@/components/DirectoryCard'
import { EpisodeGrid } from '@/components/FishingTV'
import { articleLayout, articleOutline, readingTime } from '@/lib/article-layout'
import { getListed, nearby, origin } from '@/lib/directory'
import { coverOf, placeOf, published, type Location, type Story } from '@/lib/editorial'
import { fishingTV, publishedEpisodes, type Episode } from '@/lib/fishing-tv'
import { topics } from '../../../../content/archive'
import { fishingMetadata, fishingSiteOrigin } from '@/lib/seo'

type Props = { params: Promise<{ path?: string[] }> }
const indexes = {
  '/saltwater/': ['Saltwater fishing', 'Stories from New England’s bays, beaches and offshore waters.', 'saltwater'],
  '/freshwater/': ['Freshwater fishing', 'Trout water, bass lakes and trips inland.', 'freshwater'],
  '/destinations/': ['Fishing destinations', 'Explore fishing towns and waters across New England.', 'destinations'],
  '/archive/': ['From the archive', 'Fishing and waterfront stories adapted from the New England Boating magazine archive.', 'archive'],
} as const

function formatLocation(location?: Location) {
  return location && [location.title, location.state].join(', ')
}

function StoryCard({ story }: { story: Story }) {
  const time = readingTime(story.body)
  return <article className="directory-listing-card fishing-card">
    <Link className="directory-card-image" href={story.path} tabIndex={-1} aria-hidden="true">
      <img src={coverOf(story)} alt="" loading="lazy" />
    </Link>
    <div className="directory-card-copy">
      <p className="eyebrow">{story.category ? topics[story.category] : 'Fishing'}</p>
      <h3><Link href={story.path}>{story.title}</Link></h3>
      {formatLocation(placeOf(story)) && <p className="directory-card-location">{formatLocation(placeOf(story))}</p>}
      <p className="directory-card-summary">{story.summary}</p>
      <div className="directory-card-bottom">
        <Link href={story.path}>Read story <span aria-hidden="true">→</span></Link>
        {time && <span className="fishing-read-time">{time}</span>}
      </div>
    </div>
  </article>
}

function Stories({ stories }: { stories: Story[] }) {
  return <div className="fishing-grid">{stories.map(story => <StoryCard key={story.id} story={story} />)}</div>
}

async function Nearby({ location }: { location?: Location }) {
  const listings = await nearby(location?.latitude, location?.longitude)
  if (!location) return null
  return <section className="fishing-nearby" aria-labelledby="nearby-title">
    <div className="shell">
      <p className="eyebrow">My Northeast Guide</p><h2 id="nearby-title">{listings.length ? 'Nearby businesses' : 'Explore the Directory'}</h2>
      <div className="fishing-grid guide-partners">
        <article className="card guide-listing-cta"><a href={getListed}><div className="card-text">
          <span className="eyebrow">For businesses</span><h3>Get listed here</h3>
          <p>Reach anglers planning their next trip in My Northeast Guide.</p>
        </div></a></article>
        {listings.map(listing => <DirectoryCard key={listing.id} listing={listing} />)}
        {!listings.length && <article className="card"><a href={origin + '/directory/'}><div className="card-text">
          <h3>Browse businesses</h3><p>Find places to stay, eat and explore across New England.</p>
        </div></a></article>}
      </div>
    </div>
  </section>
}

function Contents({ headings }: { headings: ReturnType<typeof articleOutline> }) {
  const mainLevel = Math.min(...headings.map(heading => heading.level))
  return <ol>{headings.map(({ id, title, level }) =>
    <li key={id} className={level > mainLevel ? 'fishing-toc-subsection' : undefined}><a href={`#${id}`}>{title}</a></li>
  )}</ol>
}

export async function Article({ story }: { story: Story }) {
  const location = placeOf(story)
  const author = await articleByline(story.id)
  const { archiveCredit, archivePhotography } = story
  const authorName = author?.name || archiveCredit
  const sameCredit = authorName && authorName === archivePhotography
  const coverCaption = story.coverCaption === `Photo by ${archivePhotography}.` ? undefined : story.coverCaption
  const body = story.body && articleLayout(story.body)
  const time = readingTime(story.body)
  const headings = articleOutline(body)
  const headingsByNode = new Map(headings.map(heading => [heading.node, heading]))
  return <>
    <article>
      <header className="shell fishing-intro article-hero">
        <Link className="eyebrow" href={story.category === 'archive' ? '/archive/' : `/${story.category || 'archive'}/`}>{story.category ? topics[story.category] : 'Fishing'}</Link>
        <h1>{story.title}</h1>
        <p className="fishing-dek">{story.summary}</p>
        {(authorName || archivePhotography) && <div className="fishing-credits">
          {authorName && <span className="article-author">
            {author?.portrait && <img src={author.portrait} alt="" width={36} height={36} />}
            <span>{sameCredit ? 'Written and photographed by' : 'By'} <strong>{authorName}</strong></span>
          </span>}
          {archivePhotography && !sameCredit && <span>Photography by <strong>{archivePhotography}</strong></span>}
        </div>}
        <div className="fishing-byline">
          {location && <Link href={location.path}>{formatLocation(location)}</Link>}
          {story.archiveIssue && <span>{story.archiveIssue}</span>}
          {time && <span>{time}</span>}
        </div>
      </header>
      {!story.hideHeroImage && (story.cover || story.coverPath) && <figure data-cover-fit={story.coverFit || undefined} className={`shell fishing-cover${story.coverPath === "/archive/moosehead.webp" && !story.cover ? " fishing-cover-moosehead" : ""}`}>
        <img src={coverOf(story)} alt={typeof story.cover === 'object' ? story.cover?.alt || '' : ''} />
        {coverCaption && <figcaption className="cover-caption">{coverCaption}</figcaption>}
      </figure>}
      <div className="shell"><AdSlot placementKey="editorial-leaderboard" destination={location?.path} /></div>
      <div className="shell fishing-article-grid">
        {headings.length > 0 && <details className="fishing-toc fishing-toc-mobile">
          <summary>In this article</summary>
          <nav aria-label="In this article"><Contents headings={headings} /></nav>
        </details>}
        <div className="article-prose">
          {body && <RichText data={body} converters={({ defaultConverters }) => ({
            ...defaultConverters,
            upload: ({ node }) => <ArticlePhoto node={node} />,
            heading: args => {
              const converter = defaultConverters.heading
              const heading = typeof converter === 'function' ? converter(args) : converter
              const section = headingsByNode.get(args.node)
              if (!section || !isValidElement<{ id: string; tabIndex: number }>(heading)) return heading
              const props = { id: section.id, tabIndex: -1 }
              const [text] = args.node.children
              return args.node.children.length === 1 && text.type === 'text' && 'format' in text && text.format === 0
                ? cloneElement(heading, props, section.title)
                : cloneElement(heading, props)
            },
          })} />}
          {story.archiveIssue && <p className="fishing-source">{story.archiveExcerpt ? 'Adapted from an excerpt in' : 'Adapted from'} <em>{story.archivePublication || 'New England Boating'}</em>, {story.archiveIssue}.</p>}
        </div>
        <div className="fishing-sidebar">
          {headings.length > 0 && <nav className="fishing-toc fishing-toc-desktop" aria-labelledby="article-contents">
            <h2 id="article-contents">In this article</h2>
            <Contents headings={headings} />
          </nav>}
          <AdSlot placementKey="listing-sidebar" format="rectangle" destination={location?.path} />
        </div>
      </div>
    </article>
    <Nearby location={location} />
  </>
}

const editorPickPaths = [
  '/articles/spring-salmon-on-winnipesaukee/',
  '/articles/why-fish-come-off-the-line/',
  '/articles/hal-lyman-buzzards-bay-fly-fishing/',
]

function Home({ stories, episodes }: { stories: Story[]; episodes: Episode[] }) {
  const lead = stories.find(story => story.path === '/articles/block-island-striped-bass/') ||
    stories.find(story => story.featured) || stories[0]
  const remaining = stories.filter(story => story !== lead)
  const picks = editorPickPaths.flatMap(path => remaining.filter(story => story.path === path))
  const archiveStories = remaining.filter(story => !picks.includes(story))

  return <>
    {lead && <section className="shell editor-desk" aria-label="Featured stories">
      <Link className="editor-lead" href={lead.path}>
        <img src={coverOf(lead)} alt="" fetchPriority="high" />
        <div className="editor-lead-copy">
          <p className="eyebrow">Featured story{placeOf(lead) ? ` · ${placeOf(lead)?.state}` : ''}</p>
          <h1>{lead.title}</h1>
          <p>{lead.summary}</p>
          <span className="editor-read">Read the feature <span aria-hidden="true">→</span></span>
        </div>
      </Link>
      {picks.length > 0 && <section className="editor-picks" aria-labelledby="editor-picks-title">
        <h2 id="editor-picks-title">Editor’s picks</h2>
        <ul>{picks.map(story => <li key={story.id}>
          <Link href={story.path}>
            <img src={coverOf(story)} alt="" />
            <div>
              <p className="eyebrow">{story.category ? topics[story.category] : 'Fishing'}</p>
              <h3>{story.title}</h3>
            </div>
          </Link>
        </li>)}</ul>
      </section>}
    </section>}
    <div className="shell"><AdSlot placementKey="home-leaderboard" /></div>
    <section className="shell fishing-section"><div className="fishing-heading"><h2>From the archive</h2><Link href="/archive/">Browse the archive →</Link></div>
      <Stories stories={archiveStories.slice(0, 3)} />
    </section>
    <div className="shell"><AdSlot placementKey="home-middle" /></div>
    {(['saltwater', 'freshwater'] as const).map(topic => <section className="shell fishing-section" key={topic}>
      <div className="fishing-heading"><h2>{topics[topic]}</h2><Link href={`/${topic}/`}>Explore {topics[topic].toLowerCase()} →</Link></div>
      <Stories stories={archiveStories.filter(story => story.category === topic).slice(0, 3)} />
    </section>)}
    {episodes.length > 0 && <section className="shell fishing-section">
      <div className="fishing-heading"><h2>{fishingTV.title}</h2><Link href="/watch/">Browse all episodes</Link></div>
      <EpisodeGrid episodes={episodes.slice(0, 3)} />
    </section>}
  </>
}

export async function Destination({ location, stories }: { location: Location; stories: Story[] }) {
  return <AdTakeover destination={location.path}>
    <section className="shell fishing-intro">
      <Link className="eyebrow" href="/destinations/">{location.state}</Link>
      <h1>{location.title}</h1>
    </section>
    <div className="shell"><AdSlot placementKey="destination-middle" destination={location.path} /></div>
    <section className="shell fishing-section">
      <h2>Fishing stories</h2>
      <Stories stories={stories} />
    </section>
    <Nearby location={location} />
  </AdTakeover>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path = [] } = await params
  const key = path.length ? `/${path.join('/')}/` : '/'
  const siteOrigin = await fishingSiteOrigin()
  const index = indexes[key as keyof typeof indexes]
  if (index) return fishingMetadata({ path: key, title: index[0], description: index[1] }, null, siteOrigin)
  if (key === '/') return fishingMetadata({
    path: key,
    title: 'New England Fishing',
    description: 'Fishing stories, techniques and destinations from across New England.',
  }, null, siteOrigin)
  const { stories, locations } = await published()
  const story = stories.find(entry => entry.path === key)
  if (story) return fishingMetadata({
    path: key, title: story.title, description: story.summary, image: coverOf(story), article: true,
  }, story.seo, siteOrigin)
  const location = locations.find(entry => entry.path === key)
  return location ? fishingMetadata({
    path: key, title: location.title, description: `Fishing stories and places near ${location.title}.`,
  }, location.seo, siteOrigin) : {}
}

export default async function Page({ params }: Props) {
  const { path = [] } = await params
  if (!path.length) {
    const [{ stories }, episodes] = await Promise.all([published(), publishedEpisodes()])
    return <Home stories={stories} episodes={episodes} />
  }
  const { stories, locations } = await published()
  const key = `/${path.join('/')}/`
  const story = stories.find(entry => entry.path === key)
  if (story) return <Article story={story} />
  const location = locations.find(entry => entry.path === key)
  if (location) return <Destination location={location} stories={stories.filter(entry => placeOf(entry)?.id === location.id)} />
  const index = indexes[key as keyof typeof indexes]
  if (!index) notFound()
  const [title, summary, topic] = index
  const selected = topic === 'archive' ? stories : stories.filter(entry => entry.category === topic)
  const showInfeed = selected.length > 6
  return <section className="shell fishing-index">
    <header className="fishing-intro"><h1>{title}</h1><p className="fishing-dek">{summary}</p></header>
    <AdSlot placementKey="directory-leaderboard" />
    {topic === 'destinations' && <ul className="fishing-places">{locations.map(place => <li key={place.id}><Link href={place.path}>{formatLocation(place)}</Link></li>)}</ul>}
    <Stories stories={showInfeed ? selected.slice(0, 6) : selected} />
    {showInfeed && <>
      <AdSlot placementKey="directory-infeed" format="infeed" />
      <Stories stories={selected.slice(6)} />
      <AdSlot placementKey="directory-footer" />
    </>}
  </section>
}
