import { getCloudflareContext } from "@opennextjs/cloudflare";
import { ensureAdvertising } from "./ad-store";
import { demoOriginAllowed } from "./ad-engine";
export const noStore = {
  "Cache-Control": "private, no-store, max-age=0",
  Vary: "Origin",
  "X-Robots-Tag": "noindex",
};
export const bot = (req: Request) =>
  /bot|spider|crawler|headless|preview|facebookexternalhit|slurp/i.test(
    req.headers.get("user-agent") || "",
  );
export async function adContext(req: Request) {
  const { env }: any = await getCloudflareContext({ async: true });
  const db = env.D1;
  await ensureAdvertising(db);
  const secret = env.PAYLOAD_SECRET || process.env.PAYLOAD_SECRET;
  if (!secret) throw Error("Ad receipt secret missing.");
  const allowed = demoOriginAllowed(
    req.url,
    env.SITE_URL || "",
    env.DEMO_ADS === "enabled",
    env.PREVIEW_URL || "",
  );
  const setting = await db
    .prepare("SELECT demos FROM ad_config WHERE id=1")
    .first();
  return { db, secret, demo: allowed && !!setting?.demos };
}
export function sameOrigin(req: Request) {
  return req.headers.get("origin") === new URL(req.url).origin;
}
export async function limited(req: Request, db: any, secret: string) {
  // Only the trusted edge IP is used; no visitor ID, raw IP, cookie or fingerprint is stored.
  const ip = req.headers.get("cf-connecting-ip");
  const stamp = Math.floor(Date.now() / 60000);
  const bytes = new Uint8Array(
    await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(
        `${secret}:${stamp}:${ip || "local-development"}`,
      ),
    ),
  );
  const hash = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
    "",
  );
  const row = await db
    .prepare(
      `INSERT INTO request_limits VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count`,
    )
    .bind("ads:" + hash, Math.floor(Date.now() / 1000) + 120)
    .first();
  if (row.count === 1)
    await db
      .prepare("DELETE FROM request_limits WHERE expires_at<?")
      .bind(Math.floor(Date.now() / 1000))
      .run();
  return row.count > (ip ? 240 : 2000);
}

export async function adBody(req: Request): Promise<any> {
  const reader = req.body?.getReader();
  if (!reader) throw Error("Missing body");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 1024) {
      await reader.cancel();
      throw Error("Body too large");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}
