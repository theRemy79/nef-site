import { staffEmail } from './lib/staff-email'
import { buildConfig } from 'payload'
import { sqliteD1Adapter } from '@payloadcms/db-d1-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { r2Storage } from '@payloadcms/storage-r2'
import { getCloudflareContext } from '@opennextjs/cloudflare'
import { Advertisers, Campaigns, Orders, Placements, AdvertisingSettings } from './ad-collections'
import { configureAdvertising } from './lib/ad-store'
import { collections } from './collections'
import { installPasswordCompatibility } from './lib/password-compat'

installPasswordCompatibility()

const env = process.env.NODE_ENV === 'production'
  ? (await getCloudflareContext({ async: true })).env
  : (await import(/* webpackIgnore: true */ `${'__wrangler'.replaceAll('_', '')}`).then(({ getPlatformProxy }) =>
    getPlatformProxy({ persist: { path: '.wrangler/state/v3' }, remoteBindings: false }))).env

configureAdvertising(env.D1)

const secret = process.env.PAYLOAD_SECRET || env.PAYLOAD_SECRET
if (!secret) throw new Error('Set a dedicated Fishing PAYLOAD_SECRET')

export default buildConfig({
  auth: { passwordHashIterations: 100000 },
  admin: { user: 'users', components: { beforeDashboard: ['@/components/EditorWelcome#EditorWelcome'], beforeNavLinks: ['@/components/AdminGuideLink#AdminGuideLink'] }, meta: { titleSuffix: ' · New England Fishing' } },
  secret,
  serverURL: env.SITE_URL,
  email: () => staffEmail(env.NMG_STAFF_RESEND_API_KEY),
  collections: [...collections, Advertisers, Placements, Campaigns, Orders],
  globals: [AdvertisingSettings],
  custom: { demoAds: env.DEMO_ADS === 'enabled' },
  editor: lexicalEditor(),
  db: sqliteD1Adapter({ binding: env.D1, push: false }),
  plugins: [r2Storage({ bucket: env.R2, collections: { media: true } })],
})
