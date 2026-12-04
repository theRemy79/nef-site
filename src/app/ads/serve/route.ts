import { serveAd } from "@/lib/ad-engine";
import {
  adContext,
  adBody,
  bot,
  limited,
  noStore,
  sameOrigin,
} from "@/lib/ad-http";
export async function POST(req: Request) {
  if (!sameOrigin(req))
    return new Response(null, { status: 403, headers: noStore });
  if (bot(req)) return Response.json({ ad: null }, { headers: noStore });
  if (Number(req.headers.get("content-length") || 0) > 1024)
    return new Response(null, { status: 413, headers: noStore });
  try {
    const { placement, destination = "*" } = await adBody(req);
    if (
      typeof placement !== "string" ||
      typeof destination !== "string" ||
      destination.length > 250 ||
      !/^[a-z0-9-]{1,70}$/.test(placement) ||
      !(destination === "*" || /^\/destinations\/[a-z0-9-]+\/(?:[a-z0-9-]|%[a-f0-9]{2})+\/$/.test(destination))
    )
      return new Response(null, { status: 400, headers: noStore });
    const { db, secret, demo } = await adContext(req);
    if (await limited(req, db, secret))
      return new Response(null, { status: 429, headers: noStore });
    return Response.json(
      { ad: await serveAd(db, placement, destination, demo, secret) },
      { headers: noStore },
    );
  } catch {
    return Response.json({ ad: null }, { status: 503, headers: noStore });
  }
}
