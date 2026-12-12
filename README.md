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

## Article editing

Set **Public byline name** and an optional **Author Image** on the editor’s
account. Select that account in the article’s **Author Account** field.

Choose a **Hero / card image** before publishing. Existing archive covers count
toward this requirement. **Hide hero image on the article page** keeps the cover
on cards. **Hero image fit** controls whether the article hero crops the image.

When inserting a body image, choose **Grid** in the Media picker to see
thumbnails. Open the image settings to choose centered, left, or right placement.
Left and right wrap text on wider screens and stack between paragraphs on phones.

**Article date** controls article order and defaults to the date an undated
article is first published. Review the result using **Preview** before publishing.
