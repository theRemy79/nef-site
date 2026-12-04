import { receiptId, recordAdEvent, safeAdURL } from "@/lib/ad-engine";
import { adContext, bot, noStore } from "@/lib/ad-http";
export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("token") || "";
  const { db, secret, demo } = await adContext(req);
  const id = await receiptId(token, secret);
  const row = id
    ? await db
        .prepare(
          `SELECT f.click_url,f.demo FROM ad_receipts r JOIN ad_flights f ON f.id=r.campaign WHERE r.id=? AND r.created>=? AND f.active=1 AND f.ends>?`,
        )
        .bind(
          id,
          Math.floor(Date.now() / 1000) - 86400,
          Math.floor(Date.now() / 1000),
        )
        .first()
    : null;
  if (!row || (row.demo && !demo) || !safeAdURL(row.click_url))
    return new Response("This advertisement link has expired.", {
      status: 410,
      headers: noStore,
    });
  if (req.method === "GET" && !bot(req))
    await recordAdEvent(db, token, "clicks", secret);
  return new Response(null, {
    status: 302,
    headers: {
      ...noStore,
      Location: row.click_url,
      "Referrer-Policy": "no-referrer",
    },
  });
}
