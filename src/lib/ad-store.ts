import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { sqliteD1Adapter } from "@payloadcms/db-d1-sqlite";
import { adDDL } from "./ad-engine";

type AdvertisingDatabase = Parameters<typeof sqliteD1Adapter>[0]["binding"];

const initialize = new WeakMap<object, Promise<unknown>>();
const schema = [
  ...adDDL,
  "CREATE TABLE IF NOT EXISTS request_limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires_at INTEGER NOT NULL)",
];

let configuredDatabase: AdvertisingDatabase | undefined;

export function configureAdvertising(db: AdvertisingDatabase) {
  configuredDatabase = db;
}

export async function database() {
  if (configuredDatabase) return configuredDatabase;
  const { env } = await getCloudflareContext({ async: true }) as { env: { D1?: AdvertisingDatabase } };
  if (!env.D1) throw new Error("Fishing advertising database is unavailable.");
  return env.D1;
}

export async function ensureAdvertising(db: AdvertisingDatabase) {
  let pending = initialize.get(db);
  if (!pending) {
    const creating: Promise<unknown> = db.batch(schema.map(sql => db.prepare(sql)));
    initialize.set(db, creating);
    creating.catch(() => initialize.delete(db));
    pending = creating;
  }
  await pending;
}
