/** Independent ad delivery/measurement projection. Never imports Payload or user records. */
export const adDDL = [
  `CREATE TABLE IF NOT EXISTS ad_skins (campaign INTEGER PRIMARY KEY, image TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS ad_config (id INTEGER PRIMARY KEY CHECK(id=1), demos INTEGER NOT NULL DEFAULT 0)`,
  `INSERT OR IGNORE INTO ad_config VALUES(1,0)`,
  `CREATE TABLE IF NOT EXISTS ad_flights (id INTEGER PRIMARY KEY, name TEXT NOT NULL, advertiser TEXT NOT NULL, demo INTEGER NOT NULL, starts INTEGER NOT NULL, ends INTEGER NOT NULL, active INTEGER NOT NULL, click_url TEXT NOT NULL, model TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS ad_units (campaign INTEGER NOT NULL, placement TEXT NOT NULL, scope TEXT NOT NULL, share INTEGER NOT NULL, desktop TEXT NOT NULL, mobile TEXT NOT NULL, alt TEXT NOT NULL, width INTEGER NOT NULL, height INTEGER NOT NULL, mobile_width INTEGER NOT NULL, mobile_height INTEGER NOT NULL, PRIMARY KEY(campaign,placement,scope))`,
  `CREATE INDEX IF NOT EXISTS ad_units_placement ON ad_units(placement,scope)`,
  `CREATE TABLE IF NOT EXISTS ad_bookings (campaign INTEGER NOT NULL, placement TEXT NOT NULL, scope TEXT NOT NULL, day TEXT NOT NULL, share INTEGER NOT NULL CHECK(share BETWEEN 1 AND 100), demo INTEGER NOT NULL, PRIMARY KEY(campaign,placement,scope,day,demo))`,
  `CREATE TRIGGER IF NOT EXISTS ad_booking_capacity BEFORE INSERT ON ad_bookings BEGIN
    SELECT CASE WHEN NEW.scope <> '*' AND NEW.share + COALESCE((SELECT SUM(share) FROM ad_bookings WHERE placement=NEW.placement AND day=NEW.day AND demo=NEW.demo AND (scope='*' OR scope=NEW.scope)),0)>100 THEN RAISE(ABORT,'Ad share exceeds 100 percent') END;
    SELECT CASE WHEN NEW.scope='*' AND NEW.share + COALESCE((SELECT SUM(share) FROM ad_bookings WHERE placement=NEW.placement AND day=NEW.day AND demo=NEW.demo AND scope='*'),0) + COALESCE((SELECT MAX(total) FROM (SELECT SUM(share) AS total FROM ad_bookings WHERE placement=NEW.placement AND day=NEW.day AND demo=NEW.demo AND scope<>'*' GROUP BY scope)),0)>100 THEN RAISE(ABORT,'Ad share exceeds 100 percent') END;
  END`,
  `CREATE TABLE IF NOT EXISTS ad_rotation (key TEXT PRIMARY KEY, seq INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS ad_receipts (id TEXT PRIMARY KEY, campaign INTEGER NOT NULL, placement TEXT NOT NULL, scope TEXT NOT NULL, demo INTEGER NOT NULL, day TEXT NOT NULL, created INTEGER NOT NULL, viewed INTEGER NOT NULL DEFAULT 0, clicked INTEGER NOT NULL DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS ad_receipts_created ON ad_receipts(created)`,
  `CREATE TABLE IF NOT EXISTS ad_daily (campaign INTEGER NOT NULL, placement TEXT NOT NULL, scope TEXT NOT NULL, demo INTEGER NOT NULL, day TEXT NOT NULL, served INTEGER NOT NULL DEFAULT 0, viewable INTEGER NOT NULL DEFAULT 0, clicks INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(campaign,placement,scope,demo,day))`,
];
/** Hosted examples require explicit environment opt-in and an exact configured origin. */
export function demoOriginAllowed(
  url: string,
  site: string,
  enabled: boolean,
  preview = "",
) {
  if (localHost(url) && localHost(site)) return true;
  if (!enabled) return false;
  try {
    const origin = new URL(url).origin;
    return [site, preview]
      .filter(Boolean)
      .some((v) => new URL(v).origin === origin);
  } catch {
    return false;
  }
}
export const localHost = (value: string) => {
  try {
    return ["localhost", "127.0.0.1", "[::1]"].includes(
      new URL(value).hostname,
    );
  } catch {
    return false;
  }
};
export const safeAdURL = (value: string) => {
  try {
    const u = new URL(value);
    return ["https:", "http:"].includes(u.protocol) &&
      !u.username &&
      !u.password
      ? u.href
      : null;
  } catch {
    return null;
  }
};
export function flightDays(start: string, end: string) {
  const a = Date.parse(start),
    b = Date.parse(end);
  if (
    !Number.isFinite(a) ||
    !Number.isFinite(b) ||
    b <= a ||
    b - a > 366 * 86400000
  )
    throw Error("Choose a positive campaign period of at most 366 days.");
  const days = [];
  for (let t = Math.floor(a / 86400000) * 86400000; t < b; t += 86400000)
    days.push(new Date(t).toISOString().slice(0, 10));
  return days;
}
export async function reserveFlight(
  db: any,
  campaign: number,
  units: any[],
  days: string[],
  demo: boolean,
) {
  // D1 batch is atomic: capacity failure restores the previous reservation, across the whole package.
  const rows = units.flatMap((u) =>
    days.map((day) => [
      campaign,
      u.placement,
      u.scope,
      day,
      u.share,
      demo ? 1 : 0,
    ]),
  );
  const statements = [
    db.prepare("DELETE FROM ad_bookings WHERE campaign=?").bind(campaign),
  ];
  // Six bindings per row; 16 rows stay below D1's 100-parameter statement limit.
  for (let i = 0; i < rows.length; i += 16) {
    const chunk = rows.slice(i, i + 16);
    statements.push(
      db
        .prepare(
          "INSERT INTO ad_bookings VALUES " +
            chunk.map(() => "(?,?,?,?,?,?)").join(","),
        )
        .bind(...chunk.flat()),
    );
  }
  await db.batch(statements);
}
export function chooseFlight<T extends { share: number }>(
  units: T[],
  sequence: number,
): T | null {
  // Permutation of 100 tickets: exact purchased shares per complete unchanged 100-opportunity cycle.
  const ticket = ((((sequence - 1) * 37) % 100) + 100) % 100;
  let cumulative = 0;
  for (const unit of units) {
    cumulative += unit.share;
    if (ticket < cumulative) return unit;
  }
  return null; // Unsold/paused inventory stays house inventory; never silently inflate sold shares.
}
export async function serveAd(
  db: any,
  placement: string,
  scope: string,
  demo: boolean,
  secret: string,
  now = Date.now(),
) {
  const day = new Date(now).toISOString().slice(0, 10),
    seconds = Math.floor(now / 1000);
  const units = (
    await db
      .prepare(
        `SELECT u.*,f.name,f.advertiser,f.click_url,f.model,s.image AS background FROM ad_units u JOIN ad_flights f ON f.id=u.campaign LEFT JOIN ad_skins s ON s.campaign=f.id
    WHERE u.placement=? AND (u.scope='*' OR u.scope=?) AND f.demo=? AND f.active=1 AND f.starts<=? AND f.ends>?
    ORDER BY f.id,u.scope`,
      )
      .bind(placement, scope, demo ? 1 : 0, seconds, seconds)
      .all()
  ).results;
  if (!units.length) return null;
  const counter = await db
    .prepare(
      `INSERT INTO ad_rotation VALUES(?,1) ON CONFLICT(key) DO UPDATE SET seq=seq+1 RETURNING seq`,
    )
    .bind(`${demo ? 1 : 0}:${placement}:${scope}:${day}`)
    .first();
  const unit = chooseFlight<any>(units, counter.seq);
  if (!unit) return null;
  const id = crypto.randomUUID();
  await db.batch([
    db
      .prepare(
        "INSERT INTO ad_receipts(id,campaign,placement,scope,demo,day,created) VALUES(?,?,?,?,?,?,?)",
      )
      .bind(id, unit.campaign, placement, scope, demo ? 1 : 0, day, seconds),
    db
      .prepare(
        `INSERT INTO ad_daily(campaign,placement,scope,demo,day,served) VALUES(?,?,?,?,?,1) ON CONFLICT(campaign,placement,scope,demo,day) DO UPDATE SET served=served+1`,
      )
      .bind(unit.campaign, placement, scope, demo ? 1 : 0, day),
  ]);
  if (counter.seq % 100 === 0)
    await db.batch([
      db
        .prepare(
          "DELETE FROM ad_receipts WHERE id IN (SELECT id FROM ad_receipts WHERE created<? LIMIT 1000)",
        )
        .bind(seconds - 86400),
      db
        .prepare("DELETE FROM ad_daily WHERE day<?")
        .bind(new Date(now - 366 * 86400000).toISOString().slice(0, 10)),
      db
        .prepare("DELETE FROM ad_rotation WHERE substr(key,-10)<?")
        .bind(new Date(now - 366 * 86400000).toISOString().slice(0, 10)),
    ]);
  return {
    campaign: unit.campaign,
    name: unit.name,
    advertiser: unit.advertiser,
    background: unit.background || null,
    demo,
    model: unit.model,
    desktop: unit.desktop,
    mobile: unit.mobile,
    alt: unit.alt,
    width: unit.width,
    height: unit.height,
    mobileWidth: unit.mobile_width,
    mobileHeight: unit.mobile_height,
    token: await signReceipt(id, secret),
    destination: scope,
  };
}
async function key(secret: string) {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}
export async function signReceipt(id: string, secret: string) {
  const signature = await crypto.subtle.sign(
    "HMAC",
    await key(secret),
    new TextEncoder().encode(id),
  );
  return (
    id +
    "." +
    Array.from(new Uint8Array(signature), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("")
  );
}
export async function receiptId(token: string, secret: string) {
  if (!/^[a-f0-9-]{36}\.[a-f0-9]{64}$/.test(token)) return null;
  const [id, signature] = token.split(".");
  return (await crypto.subtle.verify(
    "HMAC",
    await key(secret),
    Uint8Array.from(signature.match(/../g)!, (s) => parseInt(s, 16)),
    new TextEncoder().encode(id),
  ))
    ? id
    : null;
}
export async function recordAdEvent(
  db: any,
  token: string,
  event: "viewable" | "clicks",
  secret: string,
  now = Date.now(),
) {
  const id = await receiptId(token, secret);
  if (!id) return null;
  const flag = event === "viewable" ? "viewed" : "clicked";
  // Atomic conditional update + RETURNING prevents duplicate beacons from increasing a counter twice.
  const results = await db.batch([
    db
      .prepare(
        `UPDATE ad_receipts SET ${flag}=1 WHERE id=? AND ${flag}=0 AND created>=? RETURNING *`,
      )
      .bind(id, Math.floor(now / 1000) - 86400),
    db
      .prepare(
        `UPDATE ad_daily SET ${event}=${event}+1 WHERE (campaign,placement,scope,demo,day)=(SELECT campaign,placement,scope,demo,day FROM ad_receipts WHERE id=?) AND changes()=1`,
      )
      .bind(id),
  ]);
  return results[0].results[0] || null;
}
