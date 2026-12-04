'use client'

import { useState } from 'react'
import { origin } from '@/lib/directory'

export type DirectoryListing = {
  slug: string; name: string; image?: string; category?: string; town?: string; state?: string;
  summary?: string; distanceMiles?: number; placement?: string; partnerTier?: string; displayTier?: string; claimed?: boolean | number;
}

export default function DirectoryCard({ listing }: { listing: DirectoryListing }) {
  const [failed, setFailed] = useState(false)
  const href = origin + '/places/' + listing.slug + '/'
  let image: URL | undefined
  if (listing.image && !failed) {
    try {
      const url = new URL(listing.image, origin)
      if (url.protocol === 'https:' && !url.username && !url.password) image = url
    } catch {}
  }
  const representative = image?.pathname.includes('/assets/categories/')
  const slug = encodeURIComponent(listing.slug)
  const tier = listing.displayTier || listing.partnerTier
  const tierName = tier && ['bronze','silver','gold','platinum','emerald'].includes(tier) ? tier[0].toUpperCase() + tier.slice(1) : ''
  const location = [listing.town, listing.state].filter(Boolean).join(', ')
  const distance = listing.distanceMiles
  return <article className="directory-listing-card">
    <a className="directory-card-image" href={href} aria-label={listing.name}>
      {image ? <img src={image.href} alt={representative ? 'AI-generated representative category image' : listing.name} loading="lazy" onError={() => setFailed(true)} /> :
        <span className="directory-no-photo">Discover a Northeast original</span>}
    </a>
    <div className="directory-card-copy">
      <p className="eyebrow">{listing.category || 'From the Directory'}</p>
      <h3><a href={href}>{listing.name}</a></h3>
      <p className="directory-card-location">{location || 'Location details being confirmed'}
        {typeof distance === 'number' && <span> · {distance < .1 ? 'Less than 0.1' : distance.toFixed(1)} mi away</span>}
      </p>
      {listing.summary && <p className="directory-card-summary">{listing.summary}</p>}
      <div className="directory-card-bottom"><div className="directory-card-actions">
        <a href={href}>Explore listing ↗</a>
        <a href={origin + '/account/?save=' + slug + '#favorites'} aria-label={'Add ' + listing.name + ' to favorites'}>♡ <span>Add to favorites</span></a>
      </div>
        {tierName ? <span className={'directory-medal directory-badge-'+tier}>
          <svg viewBox="0 0 64 72" aria-hidden="true">
            <path className="directory-medal-ribbon" d="m16 47-4 23 20-10 20 10-4-23" />
            <path className="directory-medal-shield" d="M8 5h48v29c0 15-24 24-24 24S8 49 8 34Z" />
            <path d="m32 14 5 13 13 5-13 5-5 13-5-13-13-5 13-5Z" />
            <path fill="white" d="m32 23 3 7 7 2-7 3-3 7-3-7-7-3 7-2Z" />
          </svg>
          <span>{tierName}<small>{tier==='bronze'?'Directory listing':'Directory partner'}</small></span>
        </span> : listing.placement === 'partner' && <span>Directory partner</span>}
      </div>
    </div>
  </article>
}
