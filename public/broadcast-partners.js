(() => {
  const script = document.currentScript
  if (!script || document.querySelector('nmg-broadcast-partners')) return
  const origin = new URL(script.src).origin
  const brands = [
    { name: 'NBC Boston', file: 'nbc-boston.png', width: 150, height: 63 },
    { name: 'NBC Sports Boston', file: 'nbc-sports-boston.png', width: 500, height: 163 },
    { name: 'NECN', file: 'necn.png', width: 150, height: 51 },
  ]

  const strip = document.createElement('nmg-broadcast-partners')
  const root = strip.attachShadow({ mode: 'open' })
  root.innerHTML = `
    <style>
      :host { display: block; background: white; border-bottom: 1px solid #cddde0; }
      section { width: min(1280px, calc(100% - 96px)); margin-inline: auto; display: flex;
        align-items: center; justify-content: center; gap: clamp(1.5rem, 5vw, 4rem); padding-block: .9rem; }
      h2 { margin: 0; color: #4b6570; font: 600 .8rem/1.4 Barlow, Arial, sans-serif; letter-spacing: .08em; }
      ul { display: flex; align-items: center; justify-content: center; gap: clamp(1.1rem, 4vw, 3rem);
        padding: 0; margin: 0; list-style: none; }
      li { display: flex; align-items: center; }
      img { display: block; width: clamp(64px, 18vw, 108px); height: 38px; object-fit: contain; }
      @media (max-width: 650px) {
        section { width: calc(100% - 32px); flex-direction: column; gap: .35rem; }
        img { height: 32px; }
      }
    </style>
    <section aria-labelledby="broadcast-partners-title">
      <h2 id="broadcast-partners-title">Broadcast partners</h2>
      <ul></ul>
    </section>
  `
  root.querySelector('ul').replaceChildren(...brands.map(brand => {
    const tile = document.createElement('li')
    const logo = document.createElement('img')
    logo.src = `${origin}/network/broadcasters/${brand.file}`
    logo.alt = brand.name
    logo.width = brand.width
    logo.height = brand.height
    tile.append(logo)
    return tile
  }))

  function mount() {
    const path = window.location.pathname.replace(/\/$/, '')
    const hero = (path === '/television' || path === '/watch') && document.querySelector('main .watch-hero')
    if (!hero) {
      if (strip.isConnected) strip.remove()
      return
    }
    if (hero.nextElementSibling !== strip) hero.after(strip)
  }

  mount()
  new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true })
})()
