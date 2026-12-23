import { APIError } from "payload";
import { database, ensureAdvertising } from "./ad-store";
import { flightDays, localHost, reserveFlight, safeAdURL } from "./ad-engine";
import { idOf } from "./ad-access";
const hold = ["approved", "paused"];
const fail = (message: string): never => {
  throw new APIError(message, 409);
};
export async function resolveAdUnits(doc: any, req: any) {
  if (doc.takeoverBackground) {
    if (doc.packageType !== "takeover" || doc.deliveryModel !== "exclusive")
      fail("Background skins require an exclusive takeover package.");
    const skin: any = await req.payload.findByID({
      collection: "media",
      id: idOf(doc.takeoverBackground),
      depth: 0,
      req,
    });
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(skin.mimeType) ||
      !skin.rightsConfirmed
    )
      fail(
        "The takeover background must be an image with confirmed usage rights.",
      );
  }
  const allocations = doc.allocations?.length
    ? doc.allocations
    : doc.placement
      ? [
          {
            placement: doc.placement,
            share: 100,
            desktopCreative: doc.creative,
            mobileCreative: doc.creative,
          },
        ]
      : [];
  if (!allocations.length || allocations.length > 12)
    fail("Choose one to twelve placement allocations.");
  const scope = doc.destination
    ? (
        await req.payload.findByID({
          collection: "destinations",
          id: idOf(doc.destination),
          depth: 0,
          req,
        })
      ).path
    : "*";
  const seen = new Set();
  const units = [];
  for (const row of allocations) {
    const placement: any = await req.payload.findByID({
      collection: "placements",
      id: idOf(row.placement),
      depth: 0,
      req,
    });
    if (scope !== "*" && !placement.key.startsWith("destination-"))
      fail(
        "Destination-targeted campaigns must use destination placements. Create a separate sitewide display campaign for homepage, directory or sidebar inventory.",
      );
    if (placement.key === "partners-middle")
      fail("This site does not have a Partners page. Choose another placement.");
    if (!doc.demo && placement.key === "demo-leaderboard")
      fail("The demo lab is only for mock campaigns.");
    if (!placement.active) fail("Every allocated placement must be active.");
    if (seen.has(placement.key))
      fail("A placement can appear only once per campaign.");
    seen.add(placement.key);
    const share = doc.deliveryModel === "exclusive" ? 100 : row.share;
    if (!Number.isInteger(share) || share < 1 || share > 100)
      fail("Each share must be a whole percentage from 1 to 100.");
    if (!row.desktopCreative || !row.mobileCreative)
      fail("Upload both desktop and mobile artwork for each allocation.");
    const desktop: any = await req.payload.findByID({
      collection: "media",
      id: idOf(row.desktopCreative),
      depth: 0,
      req,
    });
    const mobile: any = await req.payload.findByID({
      collection: "media",
      id: idOf(row.mobileCreative),
      depth: 0,
      req,
    });
    for (const [image, size] of [
      [desktop, placement.desktopSize],
      [mobile, placement.mobileSize],
    ] as any) {
      const match = String(size).match(/^(\d+)\s*[×x]\s*(\d+)$/);
      if (
        !match ||
        !image?.mimeType?.startsWith("image/") ||
        !image.rightsConfirmed ||
        image.width !== Number(match[1]) ||
        image.height !== Number(match[2])
      )
        fail(
          `Artwork for ${placement.name} must match ${size} exactly and have confirmed usage rights.`,
        );
    }
    units.push({
      placement: placement.key,
      scope,
      share,
      desktop: `/ads/artwork/${encodeURIComponent(desktop.filename)}?v=${encodeURIComponent(desktop.updatedAt || "1")}`,
      mobile: `/ads/artwork/${encodeURIComponent(mobile.filename)}?v=${encodeURIComponent(mobile.updatedAt || "1")}`,
      alt: desktop.alt,
      width: desktop.width,
      height: desktop.height,
      mobileWidth: mobile.width,
      mobileHeight: mobile.height,
    });
  }
  if (doc.packageType === "takeover") {
    if (
      doc.deliveryModel !== "exclusive" ||
      scope === "*" ||
      ![
        "destination-masthead",
        "destination-left",
        "destination-right",
        "destination-middle",
      ].every((key) => seen.has(key))
    )
      fail(
        "A destination takeover needs a destination, exclusive delivery, masthead, both rails and destination-middle allocations.",
      );
  }
  return units;
}
const contract = (doc: any) =>
  JSON.stringify({
    advertiser: idOf(doc.advertiser),
    demo: !!doc.demo,
    model: doc.deliveryModel,
    package: doc.packageType,
    destination: idOf(doc.destination) || null,
    start: doc.startsAt,
    end: doc.endsAt,
    quote: doc.quoteCents ?? null,
    units: (doc.allocations || [])
      .map((a: any) => ({
        p: idOf(a.placement),
        s: doc.deliveryModel === "exclusive" ? 100 : a.share,
        d: idOf(a.desktopCreative),
        m: idOf(a.mobileCreative),
      }))
      .sort((a: any, b: any) => a.p - b.p),
  });
export async function validateCampaign({ data, originalDoc, req }: any) {
  const doc = { ...originalDoc, ...data };
  const orders = originalDoc
    ? await req.payload.find({
        collection: "orders",
        where: {
          and: [
            { campaign: { equals: originalDoc.id } },
            { status: { in: ["paid", "pending"] } },
          ],
        },
        limit: 1,
        depth: 0,
        overrideAccess: true,
        req,
      })
    : null;
  if (
    originalDoc &&
    (hold.includes(originalDoc.status) || orders?.totalDocs) &&
    contract(doc) !== contract(originalDoc)
  )
    fail(
      "Cancel this reserved campaign and duplicate it to change dates, allocations or commercial terms. Pausing retains inventory.",
    );
  if (!hold.includes(doc.status)) return data;
  if (
    doc.demo &&
    !localHost(req.payload.config.serverURL) &&
    !req.payload.config.custom?.demoAds
  )
    fail(
      "Mock campaigns require local development or an explicitly enabled hosted demo.",
    );
  if (!doc.advertiser || !doc.creativeApproved || !safeAdURL(doc.clickURL))
    fail(
      "Choose an advertiser, approve creative and supply a complete safe destination URL.",
    );
  const advertiser: any = await req.payload.findByID({
    collection: "advertisers",
    id: idOf(doc.advertiser),
    depth: 0,
    overrideAccess: true,
    req,
  });
  if (!!advertiser.demo !== !!doc.demo)
    fail(
      "Mock advertisers require mock campaigns; commercial advertisers require commercial campaigns.",
    );
  if (!doc.demo && (!Number.isInteger(doc.quoteCents) || doc.quoteCents < 1))
    fail("An approved commercial campaign needs a positive quote in cents.");
  const days = flightDays(doc.startsAt, doc.endsAt),
    units = await resolveAdUnits(doc, req);
  const db = await database();
  await ensureAdvertising(db);
  for (const unit of units) {
    const existing = (
      await db
        .prepare(
          "SELECT day,scope,SUM(share) total FROM ad_bookings WHERE placement=? AND demo=? AND day>=? AND day<=? AND campaign<>? GROUP BY day,scope",
        )
        .bind(
          unit.placement,
          doc.demo ? 1 : 0,
          days[0],
          days[days.length - 1],
          doc.id || -1,
        )
        .all()
    ).results;
    for (const day of days) {
      const rows = existing.filter((r: any) => r.day === day),
        global = rows.find((r: any) => r.scope === "*")?.total || 0;
      const scoped =
        unit.scope === "*"
          ? Math.max(
              0,
              ...rows
                .filter((r: any) => r.scope !== "*")
                .map((r: any) => r.total),
            )
          : rows.find((r: any) => r.scope === unit.scope)?.total || 0;
      if (global + scoped + unit.share > 100)
        fail(
          `Not enough share available for ${unit.placement} on ${day}. This package has not been approved.`,
        );
    }
  }
  return data;
}
export async function projectCampaign(doc: any, req: any) {
  const db = await database();
  await ensureAdvertising(db);
  if (!hold.includes(doc.status)) {
    await db.batch([
      db.prepare("DELETE FROM ad_bookings WHERE campaign=?").bind(doc.id),
      db.prepare("DELETE FROM ad_units WHERE campaign=?").bind(doc.id),
      db.prepare("DELETE FROM ad_flights WHERE id=?").bind(doc.id),
      db.prepare("DELETE FROM ad_skins WHERE campaign=?").bind(doc.id),
    ]);
    return;
  }
  // Remove the serving projection first: errors fail closed, never serve an oversold flight.
  await db.prepare("DELETE FROM ad_flights WHERE id=?").bind(doc.id).run();
  const units = await resolveAdUnits(doc, req);
  try {
    await reserveFlight(
      db,
      doc.id,
      units,
      flightDays(doc.startsAt, doc.endsAt),
      !!doc.demo,
    );
  } catch {
    fail(
      "These dates exceed 100% share in one or more placements. This campaign is not serving. Reduce the allocation in a non-approved draft and approve again.",
    );
  }
  const advertiser: any = await req.payload.findByID({
    collection: "advertisers",
    id: idOf(doc.advertiser),
    depth: 0,
    overrideAccess: true,
    req,
  });
  const orders = doc.demo
    ? null
    : await req.payload.find({
        collection: "orders",
        where: {
          and: [
            { campaign: { equals: doc.id } },
            { status: { equals: "paid" } },
          ],
        },
        limit: 1,
        depth: 0,
        overrideAccess: true,
        req,
      });
  const active =
    doc.status === "approved" &&
    advertiser.active &&
    (doc.demo || !!orders?.totalDocs);
  const skin: any = doc.takeoverBackground
    ? await req.payload.findByID({
        collection: "media",
        id: idOf(doc.takeoverBackground),
        depth: 0,
        overrideAccess: true,
        req,
      })
    : null;
  await db.batch([
    db.prepare("DELETE FROM ad_skins WHERE campaign=?").bind(doc.id),
    ...(skin
      ? [
          db
            .prepare("INSERT INTO ad_skins(campaign,image) VALUES(?,?)")
            .bind(
              doc.id,
              `/ads/artwork/${encodeURIComponent(skin.filename)}?v=${encodeURIComponent(skin.updatedAt || "1")}`,
            ),
        ]
      : []),
    db.prepare("DELETE FROM ad_units WHERE campaign=?").bind(doc.id),
    ...units.map((u) =>
      db
        .prepare("INSERT INTO ad_units VALUES(?,?,?,?,?,?,?,?,?,?,?)")
        .bind(
          doc.id,
          u.placement,
          u.scope,
          u.share,
          u.desktop,
          u.mobile,
          u.alt,
          u.width,
          u.height,
          u.mobileWidth,
          u.mobileHeight,
        ),
    ),
    db
      .prepare("INSERT OR REPLACE INTO ad_flights VALUES(?,?,?,?,?,?,?,?,?)")
      .bind(
        doc.id,
        doc.name || doc.businessName,
        advertiser.name,
        doc.demo ? 1 : 0,
        Math.floor(Date.parse(doc.startsAt) / 1000),
        Math.floor(Date.parse(doc.endsAt) / 1000),
        active ? 1 : 0,
        doc.clickURL,
        doc.deliveryModel || "exclusive",
      ),
  ]);
}
export async function campaignChanged({ doc, req }: any) {
  await projectCampaign(doc, req);
  return doc;
}
export async function orderChanged({ doc, req }: any) {
  if (doc.campaign) {
    const c = await req.payload.findByID({
      collection: "campaigns",
      id: idOf(doc.campaign),
      depth: 0,
      overrideAccess: true,
      req,
    });
    await projectCampaign(c, req);
  }
  return doc;
}
export async function reprojectAdvertiser({ doc, req }: any) {
  const records = await req.payload.find({
    collection: "campaigns",
    where: { advertiser: { equals: doc.id } },
    limit: 1000,
    depth: 0,
    overrideAccess: true,
    req,
  });
  for (const c of records.docs)
    if (hold.includes(c.status)) await projectCampaign(c, req);
  return doc;
}
export async function syncAdSettings({ doc, req }: any) {
  const db = await database();
  await ensureAdvertising(db);
  await db
    .prepare("UPDATE ad_config SET demos=? WHERE id=1")
    .bind(doc.showDesignExamples ? 1 : 0)
    .run();
  return doc;
}

export async function placementChanged({ doc, req }: any) {
  const db = await database();
  await ensureAdvertising(db);
  if (!doc.active)
    await db
      .prepare(
        "UPDATE ad_flights SET active=0 WHERE id IN (SELECT campaign FROM ad_units WHERE placement=?)",
      )
      .bind(doc.key)
      .run();
  else {
    const records = await req.payload.find({
      collection: "campaigns",
      limit: 1000,
      depth: 0,
      overrideAccess: true,
      req,
    });
    for (const c of records.docs)
      if (
        hold.includes(c.status) &&
        (c.allocations || []).some((a: any) => idOf(a.placement) === doc.id)
      )
        await projectCampaign(c, req);
  }
  return doc;
}
export async function campaignDeleting({ id, req }: any) {
  const orders = await req.payload.find({
    collection: "orders",
    where: { campaign: { equals: id } },
    limit: 1,
    overrideAccess: true,
    req,
  });
  if (orders.totalDocs)
    fail("Campaigns with orders must be cancelled, not deleted.");
}
export async function campaignDeleted({ doc, req }: any) {
  await projectCampaign({ ...doc, status: "cancelled" }, req);
  const db = await database();
  await db.batch([
    db.prepare("DELETE FROM ad_receipts WHERE campaign=?").bind(doc.id),
    db.prepare("DELETE FROM ad_daily WHERE campaign=?").bind(doc.id),
  ]);
  return doc;
}
export async function mediaDeleting({ id, req }: any) {
  const campaigns = await req.payload.find({
    collection: "campaigns",
    where: {
      and: [
        { status: { in: hold } },
        {
          or: [
            { "allocations.desktopCreative": { equals: id } },
            { "allocations.mobileCreative": { equals: id } },
            { creative: { equals: id } },
            { takeoverBackground: { equals: id } },
          ],
        },
      ],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  });
  if (campaigns.totalDocs)
    fail(
      "This artwork is reserved by an approved or paused campaign. Cancel the campaign before changing or deleting it.",
    );
}
export async function mediaChanged({ doc, req }: any) {
  const campaigns = await req.payload.find({
    collection: "campaigns",
    where: {
      and: [
        { status: { in: hold } },
        {
          or: [
            { "allocations.desktopCreative": { equals: doc.id } },
            { "allocations.mobileCreative": { equals: doc.id } },
            { takeoverBackground: { equals: doc.id } },
          ],
        },
      ],
    },
    limit: 1000,
    depth: 0,
    overrideAccess: true,
    req,
  });
  for (const campaign of campaigns.docs) await projectCampaign(campaign, req);
  return doc;
}

export function placementChanging({ data, originalDoc }: any) {
  if (originalDoc?.key && data.key && data.key !== originalDoc.key)
    fail(
      "Placement keys are used by page templates. Create a new placement instead of renaming an existing key.",
    );
  return data;
}

export async function mediaChanging({ data, originalDoc, req }: any) {
  if (originalDoc) await mediaDeleting({ id: originalDoc.id, req });
  return data;
}
export async function destinationChanging({ data, originalDoc, req }: any) {
  if (originalDoc && data.path && data.path !== originalDoc.path) {
    const records = await req.payload.find({
      collection: "campaigns",
      where: {
        and: [
          { destination: { equals: originalDoc.id } },
          { status: { in: hold } },
        ],
      },
      limit: 1,
      depth: 0,
      overrideAccess: true,
      req,
    });
    if (records.totalDocs)
      fail(
        "This destination has reserved advertising. Cancel its campaigns before changing its URL path.",
      );
  }
  return data;
}
