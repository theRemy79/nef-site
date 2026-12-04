import { getCloudflareContext } from "@opennextjs/cloudflare";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params;
  if (
    filename.length > 220 ||
    /[\/\\\x00]/.test(filename) ||
    !/^.+\.(png|jpe?g|webp)$/i.test(filename)
  )
    return new Response(null, { status: 404 });
  const { env, ctx }: any = await getCloudflareContext({ async: true });
  const cache = (globalThis as any).caches?.default,
    key = new Request(req.url);
  const cached = cache ? await cache.match(key) : null;
  if (cached) return cached;
  const object = await env.R2.get(filename);
  if (!object)
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  const type = filename.toLowerCase().endsWith(".png")
    ? "image/png"
    : filename.toLowerCase().endsWith(".webp")
      ? "image/webp"
      : "image/jpeg";
  const headers = new Headers({
    "Content-Type": type,
    "Cache-Control": "public, max-age=86400",
    "X-Content-Type-Options": "nosniff",
    ETag: object.httpEtag,
  });
  if (req.headers.get("if-none-match") === object.httpEtag)
    return new Response(null, { status: 304, headers });
  const response = new Response(object.body, { headers });
  if (cache) { const pending=cache.put(key,response.clone()); if(ctx?.waitUntil)ctx.waitUntil(pending);else await pending; }
  return response;
}
