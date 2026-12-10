(() => {
  const script = document.currentScript
  if (!script || document.querySelector('nmg-water-conditions')) return

  const api = new URL('/api/water-conditions/', script.src)
  const savedLocation = 'nmg-water-location'
  const timeFormat = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: '2-digit',
  })
  const icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 16c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 21c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M8 11a4 4 0 1 1 8 0M12 2v1M5.6 4.6l.8.8m12-.8-.8.8"/></svg>'
  const alignment = document.createElement('style')
  alignment.textContent = `
    .topline .shell > nmg-water-conditions + .network-nav { margin-inline-start: auto; }
    @media (max-width: 850px) {
      .topline .shell > nmg-water-conditions + .network-nav { margin-inline: auto; }
    }
  `
  document.head.append(alignment)
  const host = document.createElement('nmg-water-conditions')
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = `
    <style>
      :host { display:inline-flex; flex:none; font:600 .8rem Barlow,Arial,sans-serif; }
      *,*::before,*::after { box-sizing:border-box; }
      [hidden] { display:none!important; }
      .trigger { display:flex; align-items:center; gap:.4rem; padding:.3rem 0; border:0;
        color:#c9dee3; background:transparent; font:inherit; cursor:pointer; min-height:34px; }
      .trigger:hover, .trigger:focus-visible { color:#fff; }
      .trigger:hover .trigger-label { text-decoration:underline; text-underline-offset:.24em; }
      .trigger:hover svg { color:#87d6cf; }
      button:focus-visible,select:focus-visible,a:focus-visible { outline:2px solid #b96829; outline-offset:3px; }
      svg { width:1.2rem; height:1.2rem; flex:none; }
      .badge { width:.5rem; height:.5rem; border-radius:50%; background:#ffd479; }
      dialog { padding:0; width:min(100% - 2rem, 31rem); max-height: min(90dvh, 44rem); border:1px solid #c7dbdf;
        border-radius:1rem; background:#f5fafb; color:#123c50; box-shadow:0 1.25rem 4rem #001c3a42;
        font:400 1rem/1.5 Barlow,Arial,sans-serif; }
      dialog::backdrop { background:#041c30a1; }
      .panel { padding:clamp(1rem, 4vw, 1.75rem); }
      header { display:flex; gap:1rem; align-items:center; justify-content:space-between; }
      header div { display:flex; gap:.6rem; align-items:center; }
      header svg { color:#076d73; width:1.5rem; height:1.5rem; }
      h2,h3,p { margin:0; }
      h2,h3 { font-family:"Barlow Condensed","Arial Narrow",Barlow,sans-serif; font-weight:700; line-height:1.12; }
      h2 { font-size:clamp(1.7rem, 6vw, 2.15rem); }
      h3 { font-size:1.3rem; }
      .close { width:2.1rem; height:2.1rem; border:1px solid #c7dbdf; border-radius:50%; background:white;
        color:#123c50; font-size:1.35rem; line-height:1; cursor:pointer; }
      label { display:block; margin-top:1.15rem; color:#385969; font-size:.85rem; font-weight:600; }
      select { display:block; width:100%; min-height:2.6rem; margin-top:.35rem; padding:.4rem .65rem; border:1px solid #adc7ce;
        border-radius:.45rem; background:white; color:#123c50; font:inherit; }
      .status { margin-top:.8rem; color:#4b6570; font-size:.9rem; }
      .data { display:grid; gap:.8rem; margin-top:.9rem; }
      section { padding:.8rem 1rem; background:white; border:1px solid #cddde0; border-radius:.55rem; }
      .weather { display:flex; align-items:baseline; flex-wrap:wrap; gap:.15rem .75rem; margin-top:.3rem; }
      .temperature { font:700 2rem/1 "Barlow Condensed","Arial Narrow",Barlow,sans-serif; }
      .muted { color:#4b6570; font-size:.9rem; }
      .muted:not(:first-child) { margin-top:.25rem; }
      ul { list-style:none; margin:.4rem 0 0; padding:0; }
      .tides li { display:grid; grid-template-columns:1fr auto auto; gap:.7rem; padding:.23rem 0; font-size:.94rem; }
      .tides li + li { border-top:1px solid #e1ecee; }
      .advisory { background:#fff6df; border-color:#e6cc9e; }
      .sources { display:flex; flex-wrap:wrap; gap:.35rem .9rem; margin-top:1rem; font-size:.88rem; }
      a { color:#07666e; text-underline-offset:.16em; }
      @media(max-width:720px) {
        .trigger { min-width:2rem; justify-content:center; }
        .trigger-label { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
      }
      @media(max-width:380px) { .tides li { font-size:.86rem; gap:.4rem; } }
    </style>
    <button type="button" class="trigger" aria-haspopup="dialog" title="Weather &amp; tides">
      ${icon}<span class="trigger-label">Weather &amp; tides</span><span class="badge" hidden></span>
    </button>
    <dialog aria-labelledby="conditions-title">
      <div class="panel">
        <header>
          <div>${icon}<h2 id="conditions-title">Weather &amp; tides</h2></div>
          <button type="button" class="close" aria-label="Close weather and tides" autofocus>×</button>
        </header>
        <label>Location<select><option value="boston">Boston Harbor, MA</option></select></label>
        <p class="status" role="status"></p>
        <div class="data" hidden>
          <section>
            <h3>Hourly forecast</h3>
            <div class="weather"><strong class="temperature"></strong><span class="summary"></span></div>
            <p class="wind muted"></p>
          </section>
          <section class="advisory" hidden>
            <h3>Active weather alerts</h3>
            <ul></ul>
          </section>
          <section>
            <h3>Upcoming tides</h3>
            <ul class="tides"></ul>
            <p class="tide-note muted"></p>
          </section>
        </div>
        <div class="sources" hidden>
          <a class="forecast-source" target="_blank" rel="noopener">National Weather Service</a>
          <a class="tide-source" target="_blank" rel="noopener">NOAA tide station</a>
        </div>
      </div>
    </dialog>
  `

  const find = selector => root.querySelector(selector)
  const trigger = find('.trigger')
  const dialog = find('dialog')
  const select = find('select')
  const cache = new Map()
  let selected = 'boston'
  let request
  try {
    selected = localStorage.getItem(savedLocation) || selected
  } catch {}

  function render(data) {
    const { weather, alerts, tides, coastal } = data
    select.replaceChildren(...data.locations.map(place => new Option(place.name, place.id, false, place.id === data.location)))
    find('.status').textContent = alerts === null ? 'Weather alerts are temporarily unavailable.' : ''
    find('.temperature').textContent = weather ? `${weather.temperature}°${weather.temperatureUnit}` : ''
    find('.summary').textContent = weather?.shortForecast ?? 'Forecast temporarily unavailable.'
    find('.wind').textContent = weather ? `Wind ${weather.windDirection} ${weather.windSpeed}` : ''
    const hasAlerts = Boolean(alerts?.length)
    find('.advisory').hidden = !hasAlerts
    find('.badge').hidden = !hasAlerts
    trigger.setAttribute('aria-label', hasAlerts ? 'Weather and tides, active weather alerts' : 'Weather and tides')
    find('.advisory ul').replaceChildren(...(alerts ?? []).map(alert => {
      const item = document.createElement('li')
      item.textContent = alert.headline || alert.event
      return item
    }))
    find('.tides').replaceChildren(...(tides ?? []).map(tide => {
      const item = document.createElement('li')
      const type = document.createElement('strong')
      const time = document.createElement('time')
      const height = document.createElement('span')
      type.textContent = tide.type === 'H' ? 'High' : 'Low'
      time.dateTime = tide.time
      time.textContent = timeFormat.format(new Date(tide.time))
      height.textContent = `${tide.feet.toFixed(1)} ft`
      item.append(type, time, height)
      return item
    }))
    find('.tide-note').textContent = tides?.length ? 'Predicted tide heights in feet above MLLW. Times are Eastern.'
      : coastal ? 'Tide predictions are temporarily unavailable.' : 'This inland location has no coastal tide station.'
    find('.forecast-source').href = data.forecastURL
    find('.tide-source').hidden = !data.tideURL
    if (data.tideURL) find('.tide-source').href = data.tideURL
    find('.data').hidden = false
    find('.sources').hidden = false
  }

  async function load(id) {
    const existing = cache.get(id)
    if (existing && existing.expires > Date.now()) {
      request?.abort()
      render(existing.data)
      return
    }
    if (request && !request.signal.aborted && request.location === id) return
    request?.abort()
    const controller = new AbortController()
    controller.location = id
    request = controller
    find('.status').textContent = 'Loading local conditions…'
    find('.data').hidden = true
    find('.sources').hidden = true
    find('.badge').hidden = true
    trigger.setAttribute('aria-label', 'Weather and tides')
    api.searchParams.set('location', id)
    try {
      const response = await fetch(api, { signal: controller.signal })
      if (response.status === 400 && id !== 'boston') {
        selected = 'boston'
        return load(selected)
      }
      if (!response.ok) throw Error('Conditions unavailable')
      const data = await response.json()
      if (controller.signal.aborted) return
      const incomplete = !data.weather || data.alerts === null || (data.coastal && data.tides === null)
      cache.set(id, { data, expires: Date.now() + (incomplete ? 30_000 : 120_000) })
      render(data)
    } catch {
      if (!controller.signal.aborted) find('.status').textContent = 'Conditions couldn’t load. Close and reopen the panel to retry.'
    } finally {
      if (request === controller) request = undefined
    }
  }

  trigger.addEventListener('click', () => {
    dialog.showModal()
    load(selected)
  })
  find('.close').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close()
  })
  select.addEventListener('change', () => {
    selected = select.value
    try {
      localStorage.setItem(savedLocation, selected)
    } catch {}
    load(selected)
  })

  function mount() {
    const header = document.querySelector('.topline .shell')
    const nav = header?.querySelector('.network-nav')
    if (nav && host.nextElementSibling !== nav) nav.before(host)
  }
  mount()
  new MutationObserver(() => {
    if (!host.isConnected) mount()
  }).observe(document.documentElement, { childList: true, subtree: true })
  load(selected)
})()
