import { recordAdEvent } from "@/lib/ad-engine";
import { adContext, adBody, bot, noStore, sameOrigin } from "@/lib/ad-http";
export async function POST(req: Request) {
  if (!sameOrigin(req))
    return new Response(null, { status: 403, headers: noStore });
  if (bot(req)) return new Response(null, { status: 204, headers: noStore });
  if (Number(req.headers.get("content-length") || 0) > 1024)
    return new Response(null, { status: 413, headers: noStore });
  try {
    const { token } = await adBody(req);
    if (typeof token !== "string" || token.length > 110)
      return new Response(null, { status: 400, headers: noStore });
    const { db, secret } = await adContext(req);
    await recordAdEvent(db, token, "viewable", secret);
    return new Response(null, { status: 204, headers: noStore });
  } catch {
    return new Response(null, { status: 400, headers: noStore });
  }
}
