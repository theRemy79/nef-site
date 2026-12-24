/** One catalog drives canonical URLs, authorization, dashboard cards and sidebar navigation. */
export const adminTools = {
  home: {
    href: "/admin/tools/",
    label: "Admin tools",
    description: "Guides, reporting and development examples in one workspace.",
    roles: ["admin", "editor"],
  },
  fieldGuide: {
    href: "/admin/tools/field-guide/",
    label: "Field guide",
    description:
      "Editorial handbook and administrator walkthroughs.",
    roles: ["admin", "editor"],
  },
  advertising: {
    href: "/admin/tools/advertising/",
    label: "Advertising delivery & schedule",
    description: "Campaign delivery, booked shares, schedules and CSV reports.",
    roles: ["admin", "editor"],
  },
  advertisingDemo: {
    href: "/admin/tools/examples/advertising/",
    label: "Advertising demo",
    description:
      "Practice shared rotation with sample campaigns.",
    roles: ["admin"],
  },
  takeoverDemo: {
    href: "/admin/tools/examples/destination-takeover/",
    label: "Destination takeover example",
    description: "Preview the exclusive mock destination package.",
    roles: ["admin"],
  },

} as const;
export type AdminToolKey = keyof typeof adminTools;
export function canUseAdminTool(user: unknown, key: AdminToolKey) {
  return (
    !!user &&
    typeof user === "object" &&
    "role" in user &&
    typeof user.role === "string" &&
    (adminTools[key].roles as readonly string[]).includes(user.role)
  );
}
export function adminToolLogin(key: AdminToolKey) {
  return (
    "/admin/login?" +
    new URLSearchParams({ redirect: adminTools[key].href }).toString()
  );
}
