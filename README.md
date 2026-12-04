# New England Fishing

The editorial site uses the Boating and Golf network’s Barlow type system, Directory recommendations, and Payload advertising tools. Next.js runs on Cloudflare Workers with OpenNext, D1, and R2.

## Local preview

Use Node 24.22.2 or later.

```sh
npm ci
(umask 077; printf 'PAYLOAD_SECRET=%s\n' "$(openssl rand -hex 32)" > .env.local)
npm run db:init
npm run seed
npm run dev
```

The site opens at http://localhost:8833. Payload is at `/admin/` and prompts for the first administrator on a fresh database.

`npm run seed` adds missing archive stories, their related destinations, and the standard network ad inventory. Existing editorial records remain editable in Payload. The development preview has two fictional advertisers. Look on the homepage, category indexes, article detail pages, and the Moosehead Lake destination page. The mock campaigns last 180 days, and rerunning the seed after they expire creates a new flight.

## Deployment

Assign NEF its own Cloudflare D1 database, R2 bucket, deployed origin and Payload secret. Apply the initial D1 migration before importing the editorial records. Mock delivery on a hosted preview requires the explicit `DEMO_ADS=enabled` setting, a matching `SITE_URL` or `PREVIEW_URL`, and the CMS design examples setting. Confirm the deployed URL before switching the Golf, Boating and Directory navigation links.
