import type { ReactNode } from 'react'
import Link from 'next/link'
import Script from 'next/script'
import { getListed, origin } from '@/lib/directory'
import './site.css'
import './advertising.css'
import './fishing.css'

export const metadata = {
  title: { default: 'New England Fishing', template: '%s | New England Fishing' },
  description: 'Fishing stories, techniques and destinations from across New England.',
}

function Wordmark() {
  return <Link className="brand fishing-mark" href="/" aria-label="New England Fishing home">
    <img src="/new-england-fishing.svg" width="368" height="157" alt="" />
  </Link>
}

const containerId = 'GTM-KJT9CQRB'

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en">
    <head>
      <script dangerouslySetInnerHTML={{ __html: `
        (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
        new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
        j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
        'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
        })(window,document,'script','dataLayer','${containerId}');
      ` }} />
    </head>
    <body>
    <noscript>
      <iframe title="Google Tag Manager" src={`https://www.googletagmanager.com/ns.html?id=${containerId}`}
        height="0" width="0" style={{ display: 'none', visibility: 'hidden' }} />
    </noscript>
    <Script src="/water-conditions.js" />
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header>
      <div className="topline"><div className="shell">
        <span>SIX STATES. ONE MORE CAST.</span>
        <nav className="network-nav" aria-label="Network sites">
          <a href={origin}>Directory</a>
          <a href="https://golfandleisurenewengland.com/">Golf</a>
          <a href="https://newengland-boating.pages.dev/">Boating</a>
          <Link href="/" aria-current="true">Fishing</Link>
          <a href="https://adventuresnortheast.tv/">Adventures</a>
        </nav>
      </div></div>
      <div className="fishing-header"><div className="shell">
        <Wordmark />
        <nav className="main-nav" aria-label="Fishing">
          <Link href="/saltwater/">Saltwater</Link><Link href="/freshwater/">Freshwater</Link>
          <Link href="/destinations/">Destinations</Link><Link href="/watch/">Watch</Link><Link href="/archive/">Archive</Link>
          <a className="header-cta" href={getListed}>List your business</a>
        </nav>
      </div></div>
    </header>
    <main id="main-content">{children}</main>
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div><Wordmark /><p>Fishing stories from the coast to the inland lakes.</p></div>
        <nav aria-label="Explore fishing"><h3>Explore Fishing</h3>
          <Link href="/saltwater/">Saltwater</Link><Link href="/freshwater/">Freshwater</Link>
          <Link href="/destinations/">Destinations</Link><Link href="/watch/">New England Fishing TV</Link>
          <Link href="/archive/">Magazine archive</Link>
        </nav>
        <nav aria-label="Our network"><h3>Our network</h3>
          <a href={origin}>My Northeast Guide</a><a href="https://golfandleisurenewengland.com/">Golf & Leisure New England</a>
          <a href="https://newengland-boating.pages.dev/">New England Boating</a>
        </nav>
      </div>
      <div className="shell footer-bottom"><span>© {new Date().getFullYear()} New England Fishing · Northeast Media Group</span>
        <Link href="/privacy-policy/">Privacy policy</Link>
      </div>
    </footer>
  </body></html>
}
