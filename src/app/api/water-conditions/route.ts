const locations = {
  boston: { name: 'Boston Harbor, MA', lat: 42.3548, lon: -71.0534, station: '8443970' },
  portland: { name: 'Portland, ME', lat: 43.6567, lon: -70.2467, station: '8418150' },
  portsmouth: { name: 'Fort Point, NH', lat: 43.0717, lon: -70.7117, station: '8423898' },
  newport: { name: 'Newport, RI', lat: 41.505, lon: -71.3261, station: '8452660' },
  newlondon: { name: 'New London, CT', lat: 41.3614, lon: -72.09, station: '8461490' },
  moosehead: { name: 'Moosehead Lake, ME', lat: 45.617, lon: -69.634 },
  winnipesaukee: { name: 'Lake Winnipesaukee, NH', lat: 43.601, lon: -71.329 },
  champlain: { name: 'Lake Champlain, VT', lat: 44.477, lon: -73.227 },
}

type Location = (typeof locations)[keyof typeof locations]
type Period = {
  startTime: string; endTime: string; temperature: number; temperatureUnit: string
  shortForecast: string; windSpeed: string; windDirection: string
}
type NOAAEvent = { t: string; v: string; type: 'H' | 'L' }

const userAgent = 'Northeast Media Group Water Conditions (fishing.northeastmediagroup.com)'
const cors = {
  'Access-Control-Allow-Origin': 'https://newengland-boating.pages.dev',
  'X-Content-Type-Options': 'nosniff',
}
const cached = new Map<string, { expires: number; value: ReturnType<typeof conditions> }>()

async function getJSON<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': userAgent },
    signal: AbortSignal.timeout(6000),
  })
  if (!res.ok) throw Error(`Conditions provider returned ${res.status}`)
  return res.json()
}

async function forecast(location: Location, now: Date) {
  const point = await getJSON<{ properties: { forecastHourly: string } }>(`https://api.weather.gov/points/${location.lat},${location.lon}`)
  const grid = new URL(point.properties.forecastHourly)
  if (grid.origin !== 'https://api.weather.gov') throw Error('Unexpected NWS forecast origin')
  const { properties } = await getJSON<{ properties: { periods: Period[] } }>(grid.href)
  const period = properties.periods.find(p => new Date(p.endTime) > now)
  if (!period) return null
  const { startTime, endTime, temperature, temperatureUnit, shortForecast, windSpeed, windDirection } = period
  return { startTime, endTime, temperature, temperatureUnit, shortForecast, windSpeed, windDirection }
}

async function alerts(location: Location) {
  const data = await getJSON<{ features: { properties: { event: string; headline: string } }[] }>(
    `https://api.weather.gov/alerts/active?point=${location.lat},${location.lon}`
  )
  return data.features.slice(0, 4).map(({ properties: { event, headline } }) => ({ event, headline }))
}

async function tides(station: string, now: Date) {
  const day = (d: Date) => d.toISOString().slice(0, 10).replaceAll('-', '')
  const params = new URLSearchParams({
    begin_date: day(now), end_date: day(new Date(now.getTime() + 2 * 86_400_000)),
    station, product: 'predictions', datum: 'MLLW', units: 'english',
    time_zone: 'gmt', interval: 'hilo', format: 'json', application: 'NEF_NEB_Conditions',
  })
  const data = await getJSON<{ predictions?: NOAAEvent[] }>(
    `https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?${params}`,
  )
  if (!data.predictions) throw Error('NOAA tide predictions are unavailable')
  return data.predictions
    .map(({ t, v, type }) => ({ time: `${t.replace(' ', 'T')}:00Z`, feet: Number(v), type }))
    .filter(event => new Date(event.time) > now && Number.isFinite(event.feet))
    .slice(0, 4)
}

async function conditions(location: Location) {
  const now = new Date()
  const station = 'station' in location ? location.station : null
  const [weather, notices, predictions] = await Promise.all([
    forecast(location, now).catch(() => null),
    alerts(location).catch(() => null),
    station ? tides(station, now).catch(() => null) : Promise.resolve(null),
  ])
  return {
    weather, alerts: notices, tides: predictions, coastal: !!station, updatedAt: now.toISOString(),
    forecastURL: `https://forecast.weather.gov/MapClick.php?lat=${location.lat}&lon=${location.lon}`,
    tideURL: station ? `https://tidesandcurrents.noaa.gov/noaatidepredictions.html?id=${station}` : null,
  }
}

export async function GET(req: Request) {
  const query = new URL(req.url).searchParams.get('location') ?? 'boston'
  if (!Object.hasOwn(locations, query)) {
    return Response.json({ error: 'Choose a supported location.' }, { status: 400, headers: cors })
  }
  const id = query as keyof typeof locations
  let entry = cached.get(id)
  if (!entry || entry.expires <= Date.now()) {
    entry = { expires: Date.now() + 180_000, value: conditions(locations[id]) }
    cached.set(id, entry)
  }
  const result = await entry.value
  const hasFailure = !result.weather || result.alerts === null || (result.coastal && result.tides === null)
  if (hasFailure) entry.expires = Math.min(entry.expires, Date.now() + 30_000)
  return Response.json({
    ...result, location: id, locations: Object.entries(locations).map(([key, value]) => ({ id: key, name: value.name })),
  }, { headers: { ...cors, 'Cache-Control': hasFailure ? 'public, max-age=30' : 'public, max-age=120, s-maxage=180' } })
}
