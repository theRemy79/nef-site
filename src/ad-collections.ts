import { withAdFieldHelp } from "./ad-field-help";
import type { CollectionConfig, Field, GlobalConfig, RelationshipField, TextField } from "payload";
import { admin, adminField, own, ownOrStaff, staff, staffField } from "./lib/ad-access";
import { campaignChanged, campaignDeleted, campaignDeleting, orderChanged, placementChanged,
  placementChanging, reprojectAdvertiser, syncAdSettings, validateCampaign } from "./lib/ad-cms";

const text = (name: string, required = false): TextField => ({
  name,
  type: "text",
  required,
});
const relation = (
  name: string,
  relationTo: string,
  hasMany = false,
): RelationshipField => ({
  name,
  type: "relationship",
  relationTo: relationTo as any,
  hasMany,
});
const status = (options: string[], value: string): Field => ({
  name: "status",
  type: "select",
  options,
  defaultValue: value,
  required: true,
});
export const Advertisers: CollectionConfig = {
  slug: "advertisers",
  admin: { group: "Advertising", useAsTitle: "name" },
  access: { read: staff, create: staff, update: staff, delete: () => false },
  hooks: { afterChange: [reprojectAdvertiser] },
  fields: withAdFieldHelp([
    text("name", true),
    text("contactEmail"),
    relation("user", "users"),
    { name: "active", type: "checkbox", defaultValue: true },
    {
      name: "demo",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description:
          "Illustrative brand demonstration only; no sponsorship or payment.",
      },
    },
    { name: "notes", type: "textarea" },
  ], "advertisers"),
};
export const Placements: CollectionConfig = {
  slug: "placements",
  hooks: { beforeChange: [placementChanging], afterChange: [placementChanged] },
  admin: { group: "Advertising", useAsTitle: "name" },
  access: {
    read: () => true,
    create: admin,
    update: admin,
    delete: () => false,
  },
  fields: withAdFieldHelp([
    text("name", true),
    { name: "key", type: "text", required: true, unique: true },
    {
      name: "format",
      type: "select",
      options: [
        "leaderboard",
        "rectangle",
        "infeed",
        "destination-sponsor",
        "masthead",
        "rail",
      ],
      required: true,
    },
    text("desktopSize"),
    text("mobileSize"),
    { name: "active", type: "checkbox", defaultValue: false },
  ], "placements"),
};
export const Campaigns: CollectionConfig = {
  slug: "campaigns",
  admin: {
    group: "Advertising",
    useAsTitle: "name",
    defaultColumns: ["name", "advertiser", "deliveryModel", "status", "demo"],
  },
  access: { read: ownOrStaff, create: staff, update: staff, delete: admin },
  hooks: {
    beforeChange: [validateCampaign],
    afterChange: [campaignChanged],
    beforeDelete: [campaignDeleting],
    afterDelete: [campaignDeleted],
  },
  fields: withAdFieldHelp([
    { ...relation("user", "users"), access: { update: adminField, create: adminField } },
    text("name"),
    relation("advertiser", "advertisers"),
    {
      name: "demo",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description:
          "Local-only demonstration. Never creates a payment or commercial delivery.",
      },
    },
    {
      name: "deliveryModel",
      type: "select",
      options: ["shared", "exclusive"],
      defaultValue: "shared",
      required: true,
    },
    {
      name: "packageType",
      type: "select",
      options: ["display", "takeover"],
      defaultValue: "display",
      required: true,
    },
    {
      name: "allocations",
      type: "array",
      maxRows: 12,
      admin: {
        description:
          "Share is a percentage of eligible placement opportunities, not a promised audience. Whole UTC days are reserved; end time is exclusive.",
      },
      fields: [
        {
          ...relation("placement", "placements"),
          filterOptions: ({ data }: { data: { demo?: boolean } }) => ({
            active: { equals: true },
            ...(data?.demo ? {} : { key: { not_in: ["demo-leaderboard", "partners-middle"] } }),
          }),
        },
        {
          name: "share",
          type: "number",
          min: 1,
          max: 100,
          defaultValue: 50,
          required: true,
        },
        relation("desktopCreative", "media"),
        relation("mobileCreative", "media"),
      ],
    },
    text("businessName", true),
    text("contactEmail", true),
    { name: "request", type: "textarea", required: true },
    relation("placement", "placements"),
    relation("destination", "destinations"),
    { name: "startsAt", type: "date" },
    { name: "endsAt", type: "date" },
    status(
      ["requested", "quoted", "approved", "paused", "rejected", "cancelled"],
      "requested",
    ),
    {
      name: "quoteCents",
      label: "Quoted Campaign Price ($)",
      type: "number",
      min: 1,
      validate: (value: unknown) => value == null || (typeof value === "number" && Number.isSafeInteger(value) && value > 0)
        || "Enter a positive campaign price with up to two decimal places.",
      admin: {
        components: {
          Field: "@/components/QuotePrice#QuotePrice",
          Cell: "@/components/QuotePrice#QuoteCell",
        },
      },
    },
    { name: "currency", type: "select", options: ["usd"], defaultValue: "usd" },
    relation("creative", "media"),
    {
      name: "takeoverBackground",
      type: "relationship",
      relationTo: "media",
      label: "Takeover background image",
      admin: {
        description:
          "Optional full-page skin for an exclusive takeover. Use a wide image with confirmed rights; the center is covered by editorial content. Decorative, with no separate impression or click counter.",
      },
    },
    text("clickURL"),
    { name: "creativeApproved", type: "checkbox", defaultValue: false },
    { name: "moderatorNotes", type: "textarea", access: { read: staffField } },
  ], "campaigns"),
};
export const Orders: CollectionConfig = {
  slug: "orders",
  hooks: { afterChange: [orderChanged] },
  admin: { group: "Commerce" },
  access: {
    read: own,
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: withAdFieldHelp([
    relation("user", "users"),
    relation("campaign", "campaigns"),
    text("stripeSessionId"),
    text("stripeSubscriptionId"),
    status(["pending", "paid", "failed", "expired", "refunded"], "pending"),
    { name: "amountCents", type: "number" },
    text("currency"),
    { name: "paidAt", type: "date" },
    text("lastEventId"),
  ], "orders"),
};

export const AdvertisingSettings: GlobalConfig = {
  slug: "site-settings",
  access: { read: staff, update: admin },
  hooks: { afterChange: [syncAdSettings] },
  fields: withAdFieldHelp([{ name: "showDesignExamples", type: "checkbox", defaultValue: false }], "site-settings"),
};
