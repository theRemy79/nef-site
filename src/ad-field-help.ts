import type { Field } from "payload";

const help: Record<string, Record<string, string>> = {
  "advertisers": {
    "name": "Advertiser name shown in staff records and ad delivery.",
    "contactEmail": "Business contact for this advertiser.",
    "user": "Account associated with the advertiser.",
    "active": "Controls whether this advertiser’s campaigns are eligible to serve.",
    "notes": "Internal notes about the advertiser.",
  },
  "placements": {
    "name": "Label shown when staff assign a placement.",
    "key": "Stable template key that connects this placement to a spot on the site.",
    "format": "Placement type used to determine eligible creative and delivery.",
    "desktopSize": "Expected width × height of desktop creative in pixels.",
    "mobileSize": "Expected width × height of mobile creative in pixels.",
    "active": "Makes the placement eligible for ad delivery.",
  },
  "campaigns": {
    "user": "Account associated with the campaign.",
    "name": "Staff-facing campaign name used to identify the booking.",
    "advertiser": "Advertiser responsible for this campaign.",
    "deliveryModel": "Shared rotates with other campaigns. Exclusive reserves the placement for this campaign during its schedule.",
    "packageType": "Display uses individual placements. Takeover uses a destination sponsorship package.",
    "allocations.placement": "Ad slot reserved by this allocation.",
    "allocations.share": "Percentage of eligible ad opportunities reserved for this allocation.",
    "allocations.desktopCreative": "Image displayed in this placement on desktop.",
    "allocations.mobileCreative": "Image displayed in this placement on mobile.",
    "businessName": "Business name supplied with the advertising request.",
    "contactEmail": "Contact for the campaign request and quote.",
    "request": "Campaign brief and requirements for staff review.",
    "placement": "Fallback for older campaigns with no allocation rows.",
    "destination": "Destination page targeted by the campaign.",
    "startsAt": "Start of the ad delivery window.",
    "endsAt": "Exclusive end of the ad delivery window.",
    "status": "Staff approval and delivery state. Approved campaigns still require valid dates and creative.",
    "quoteCents": "Enter US dollars, for example 1250 or $1,250.00.",
    "currency": "Currency used for the campaign quote.",
    "creative": "Fallback image for older campaigns with no allocation rows.",
    "clickURL": "URL visitors open when they click the ad.",
    "creativeApproved": "Confirms staff approval of the ad creative for delivery.",
    "moderatorNotes": "Private campaign review notes.",
  },
  "orders": {
    "user": "Customer account associated with the order.",
    "campaign": "Campaign purchased through this order.",
    "stripeSessionId": "Stripe Checkout session identifier used to reconcile the order.",
    "stripeSubscriptionId": "Stripe subscription identifier, when one applies.",
    "status": "Order payment state recorded by the billing integration.",
    "amountCents": "Order amount in whole cents.",
    "currency": "Currency recorded for the order.",
    "paidAt": "Time payment was recorded.",
    "lastEventId": "Stripe event most recently applied to this order.",
  },
  "site-settings": {
    "showDesignExamples": "Enables clearly labeled fictional advertising examples for design review.",
  },
};

export function withAdFieldHelp(fields: Field[], collection: string, parent = ""): Field[] {
  return fields.map((field) => {
    if (!("name" in field)) return field;
    const key = parent ? `${parent}.${field.name}` : field.name;
    const description = help[collection]?.[key];
    const existing = field.admin && "description" in field.admin ? field.admin.description : undefined;
    const admin = {
      ...field.admin,
      ...(description && !existing ? { description } : {}),
    };
    return ("fields" in field
      ? { ...field, admin, fields: withAdFieldHelp(field.fields, collection, key) }
      : { ...field, admin }) as Field;
  });
}
