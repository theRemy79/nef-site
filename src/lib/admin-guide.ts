/** Reviewed operating instructions. No account details, secrets or live metrics belong here. */
export type GuideWalkthrough = {
  title: string;
  goal: string;
  steps: {
    title: string;
    instruction: string;
    image?: string;
    caption?: string;
  }[];
  result: string;
};
export type GuideEntry = {
  howTo?: GuideWalkthrough;
  id: string;
  title: string;
  group: string;
  status: "working" | "partial" | "disabled" | "reference";
  summary: string;
  paragraphs: string[];
  steps?: string[];
  limits?: string[];
  collection?: string;
  global?: string;
  links?: { label: string; href: string }[];
};
export const guideReviewed = "December 23, 2026";
export const adminGuide: GuideEntry[] = [
  {
    id: "start-here", title: "Start here", group: "Getting started", status: "working",
    summary: "Work in New England Fishing. Each publication keeps its own records and advertising inventory.",
    paragraphs: ["Use Admin tools in the sidebar to return to the workspace. Editors can read the handbook and delivery report. Administrators can also open walkthroughs and previews."],
    links: [{ label: "Admin tools", href: "/admin/tools/" }, { label: "Dashboard", href: "/admin/" }],
  },
  {
    id: "publication", title: "Draft, preview and publish", group: "Getting started", status: "working",
    summary: "Save a draft before reviewing the public layout.",
    paragraphs: ["Check the path, credits, cover crop and links. Publishing makes the record public. Returning it to draft can break links from other stories."],
    links: [{ label: "Editor handbook", href: "#editor-handbook" }],
  },
  {
    id: "delivery-model",
    title: "Shared versus exclusive delivery",
    group: "Advertising field guide",
    status: "working",
    summary:
      "Sell dates and a share of ad-display opportunities, not content, visitors or guaranteed views.",
    paragraphs: [
      "Choose one model per campaign. Shared lets several campaigns reserve percentages of the same placement during overlapping dates. Exclusive reserves 100% of each selected placement; it ignores a lower percentage typed into the allocation.",
      "A placement is one ad space, such as the homepage banner. Titleist at 50% and L.L.Bean at 50% means that across a complete unchanged cycle of 100 eligible requests for that space, each is selected 50 times. They are shown on separate opportunities, not together in one banner. Counters are separate for each placement, context and UTC day; each new UTC day starts a new cycle. Small daily samples can therefore differ from a 50/50 split.",
      "A visitor can see the same brand more than once. There is no unique-person or user-frequency promise. A 50% campaign on its own leaves the other 50% as house inventory. Pausing Titleist does not increase L.L.Bean’s booked share.",
      "You can run both models on the site in different inventory. An exclusive booking cannot overlap another campaign in the same placement/scope. Sitewide allocations compete with destination-specific allocations for that placement; reservations cannot exceed 100%.",
    ],
    links: [
      {
        label: "Try the mock rotation",
        href: "/admin/tools/examples/advertising/",
      },
      {
        label: "Open the mock Cape Cod takeover",
        href: "/admin/tools/examples/destination-takeover/",
      },
    ],
  },
  {
    id: "measurement",
    title: "Read the advertising report",
    group: "Advertising field guide",
    status: "working",
    summary:
      "Booked share is the agreement; actual share is the measured result in the report window.",
    paragraphs: [
      "The report covers the last 30 UTC calendar dates and separates mock from commercial activity. Mock totals include development and QA tests, when enabled. The interactive previews run separately and never add report events. They are not evidence of real visitors.",
      "Booked share is a campaign allocation. Actual share is served responses divided by recorded opportunities for the same placement and context over the whole report window. Pauses, different start dates, short runs and eligibility changes can make actual share differ from the booked percentage. For example, a 50% booking can show 100% after only two opportunities without the scheduler being wrong.",
      "Opportunities are placement/context totals repeated on each campaign row. Do not add the repeated opportunity counts together. Served is not a confirmed view; viewable and clicks are separate measurements. Totals are per delivery, not unique people.",
      "A viewable event requires at least half a loaded image to stay visible continuously for one second in a visible tab. A signed receipt allows one viewable event and one counted click per delivery. Returning for a new delivery can count again. CTR is clicks divided by served responses.",
      "Use the question-mark buttons on column headers and summary cards. Refresh reloads the latest report; CSV exports the selected activity type. Basic crawler, origin and replay controls are in place, but these are not independently audited or fraud-certified audience figures.",
    ],
    links: [
      { label: "Open delivery reporting", href: "/admin/tools/advertising/" },
    ],
  },
  {
    id: "campaign-workflow",
    title: "Run a campaign from request to delivery",
    group: "Advertising field guide",
    status: "partial",
    summary:
      "The scheduling/delivery workflow works in the demo; commercial checkout still needs configuration.",
    paragraphs: [
      "Start a booking with Requested status. Link it to an Advertiser, assign Campaign User to the account that will pay, and prepare a quote before approval. The company contact and the paying user are separate fields; set the payer explicitly.",
      "An approved campaign reserves inventory, including while awaiting payment. A commercial ad also needs a verified paid Order before it can serve. Mock campaigns bypass payment only in local mode or at explicitly enabled hosted demo origins and never create an Order.",
      "Approved/paused dates, allocations and financial terms are locked. Cancel and duplicate to change the agreement. Paused stops serving but retains inventory; Cancelled or Quoted releases it. Campaigns with Orders must be retained and cancelled rather than deleted.",
      "Dates are UTC and end-exclusive. An end of November 10 at 00:00 stops delivery as November 10 begins. Every touched UTC day is reserved, including partial days. Use future starts for commercial checkout. Cancellation does not issue a refund.",
      "Destination targeting is supported on destination placements. A takeover requires Exclusive, a destination, its masthead, both rails and its middle banner. Those slots are reserved together; mobile substitutes masthead/banner artwork and hides the rails.",
    ],
    steps: [
      "Create/select the advertiser; review the request and paying account.",
      "Choose shared/exclusive, display/takeover, dates and destination scope.",
      "Add each placement allocation with its share and both exact-size artwork variants.",
      "Set the click URL and quote in dollars; approve the creative, then approve the campaign.",
      "Once Stripe is configured, collect the approved payment and verify webhook confirmation. Never mark an Order paid by hand.",
      "Monitor the delivery report; pause/cancel according to the agreed terms.",
    ],
    limits: [
      "Stripe test/live setup, complete hosted payment/refund/retry acceptance and final commercial terms remain outstanding.",
      "Do not promise guaranteed impressions, reach, sales or unimplemented paid listing features.",
    ],
  },
  {
    id: "advertisers",
    title: "Advertisers",
    group: "Advertising",
    status: "working",
    collection: "advertisers",
    summary: "The company behind one or more campaigns.",
    paragraphs: [
      "Create one record per company, with contact details and an optional linked account. Campaigns hold the actual dates, slots, artwork and quote. One L.L.Bean advertiser can have a shared display campaign and a separate exclusive destination campaign.",
      "Active off stops its campaigns’ delivery while preserving reservations. Advertisers are retained rather than deleted. Mock designation must agree with the campaign; do not turn the instructional mock records into real paid clients.",
    ],
  },
  {
    id: "placements",
    title: "Placements",
    group: "Advertising",
    status: "working",
    collection: "placements",
    summary:
      "The ad-space catalog and its desktop/mobile artwork requirements.",
    paragraphs: [
      "The in-feed placement on index pages uses the directory-infeed key. Its sizes are 970 × 400 desktop and 320 × 250 mobile. It participates in campaign allocations, schedules, shares and reporting like the other banners. A placement has a human name, a stable template key, format, required pixel sizes and an Active switch. The key connects it to website code; an in-use key cannot be renamed. Adding a CMS row alone does not create a new ad space on a page.",
      "Disabling a placement stops affected packages. Banner artwork is 970 × 90 desktop / 320 × 100 mobile; rectangles are 300 × 250. Takeover mastheads are 970 × 250 / 320 × 100; desktop rails are 160 × 600. Exact-size PNG, JPEG or WebP and usage rights are required.",
    ],
  },
  {
    id: "campaigns",
    title: "Campaigns",
    group: "Advertising",
    status: "partial",
    collection: "campaigns",
    summary:
      "The agreement, approvals and allocated inventory for each advertising flight.",
    paragraphs: [
      "Use Name for an identifiable flight, Advertiser for the company and User for the paying account. Requested/Quoted records do not serve. Approved reserves inventory; Paused retains reservations but stops serving; Rejected/Cancelled do not serve.",
      "Allocations are the current multi-placement workflow: choose a placement, share and desktop/mobile Media for each. The older singular Placement and Creative fields remain for compatibility; use Allocations for new campaigns.",
      "Creative approved, a safe full click URL, valid dates and available share are required for approval. Enter the quote in dollars. Type 1250 for $1,250.00. A status of Approved alone is not proof of payment or that the current time is inside the campaign dates.",
    ],
    limits: [
      "Scheduling and mock delivery are working in the demo. Live commercial checkout is disabled until Stripe and commercial acceptance are complete.",
    ],
  },
  {
    id: "media", title: "Media", group: "Editorial", status: "working", collection: "media",
    summary: "Upload a cleared image once and reuse its Media record.",
    paragraphs: ["Give each size a distinct filename and accurate alternative text. Confirm rights before using ad artwork. Check existing references before changing a shared file."],
  },
  {
    id: "articles", title: "Articles", group: "Editorial", status: "working", collection: "articles",
    summary: "Write, illustrate and publish a story.",
    paragraphs: ["Use a short summary and heading levels in the body. Check the archive credit, publication date and cover. Link the appropriate published destination and preview the result."],
  },
  {
    id: "destinations", title: "Destinations", group: "Editorial", status: "working", collection: "destinations",
    summary: "Connect stories, nearby businesses and destination sponsorships.",
    paragraphs: ["Keep established paths stable. Supply both latitude and longitude for nearby directory recommendations. Use a negative longitude in New England. Confirm the location before assigning a takeover."],
  },
  {
    id: "episodes", title: "Episodes", group: "Editorial", status: "working", collection: "episodes",
    summary: "Publish a video on Watch.",
    paragraphs: ["Enter the YouTube video ID, title and summary. Check playback and the episode image before publishing."],
    links: [{ label: "Watch", href: "/watch/" }],
  },
  {
    id: "site-settings", title: "Site settings", group: "Administration", status: "working", global: "site-settings",
    summary: "Control design examples where mock delivery is enabled.",
    paragraphs: ["The Show design examples switch affects eligible test environments. Leave it off for commercial delivery. The protected banner and takeover previews work independently of this switch."],
  },
  {
    id: "orders", title: "Orders", group: "Commerce", status: "reference", collection: "orders",
    summary: "Check payment records without changing their status.",
    paragraphs: ["Confirm the payer, campaign, amount and currency. A pending or failed order cannot activate a commercial campaign. Payment records are system-managed. Never mark an order paid manually."],
  },
  {
    id: "users", title: "Users", group: "Administration", status: "working", collection: "users",
    summary: "Assign access according to the person’s responsibilities.",
    paragraphs: ["Choose Editor for publishing work and Administrator only for staff who manage settings, users and inventory. Never share credentials."],
  },
];
