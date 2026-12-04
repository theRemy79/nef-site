/** Shared report glossary; also used by the administrator field guide. */
export const deliveryColumns = [
  [
    "Campaign / placement",
    "The campaign is the advertiser’s scheduled agreement. The placement below it is the specific ad space, such as the homepage banner. Select the campaign name to edit it in Payload.",
  ],
  [
    "Scope",
    "Where the allocation can run. Sitewide means no destination restriction for this placement; a destination slug limits it to that destination’s supported ad spaces. It does not mean every space on the site.",
  ],
  [
    "Booked share",
    "The agreed percentage of eligible display opportunities in this placement and scope. Shared 50% means half the selections over a complete unchanged 100-opportunity cycle. Exclusive always uses 100%. This is not a percentage of content, visitors or guaranteed views.",
  ],
  [
    "Opportunities",
    "Requests recorded for this placement and scope while at least one campaign is eligible, including requests assigned to house inventory. This placement total repeats across its campaign rows; do not add those rows to get total opportunities. It is not a count of people.",
  ],
  [
    "Served",
    "The number of times the system selected and returned this campaign’s ad. The visitor may never scroll to it, the image may fail to load, or the tab may be hidden. Served does not prove a view.",
  ],
  [
    "Actual share",
    "Served ÷ opportunities for this placement and scope across the report window. Small samples, different campaign dates, pauses and eligibility changes can make this differ from booked share. It is not unique audience reach.",
  ],
  [
    "Viewable",
    "A loaded image was at least 50% visible continuously for one second while the browser tab was visible. One viewable event is accepted per signed delivery receipt. This is first-party browser measurement, not independently audited reach.",
  ],
  [
    "Clicks",
    "The first accepted click redirect for each signed delivery receipt. Repeated clicks on that same receipt are not counted again. New deliveries can count again; these are not unique people.",
  ],
  [
    "CTR",
    "Click-through rate: clicks ÷ served ads × 100. For example, 2 clicks from 100 served ads is 2%. This uses served responses, not viewable ads or unique visitors.",
  ],
] as const;
export const scheduleColumns = [
  [
    "Campaign",
    "The campaign name opens its Payload record. The subtitle identifies the advertiser and whether its delivery is shared or exclusive.",
  ],
  [
    "Status",
    "Requested and Quoted do not serve. Approved reserves inventory and can serve during its dates if payment/creative checks pass; local mocks bypass payment only in development. Paused retains inventory but stops delivery. Cancelled and Rejected do not serve. Eligibility alone does not mean a future campaign is currently running.",
  ],
  [
    "Dates (UTC)",
    "Start and end of the scheduled flight in UTC. The end is exclusive: an end of November 10 at 00:00 stops delivery as November 10 begins. Reservations cover every UTC day touched, even partial days.",
  ],
  [
    "Reserved inventory",
    "Each allocated placement and its booked share. A takeover reserves all its component slots together. Shared reservations cannot exceed 100% in an overlapping placement/scope; pausing retains the reservation.",
  ],
] as const;
