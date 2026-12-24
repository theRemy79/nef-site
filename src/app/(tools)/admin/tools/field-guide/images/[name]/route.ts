import { viewer } from "@/lib/ad-tools";
import { canUseAdminTool } from "@/lib/admin-tools";
import images from "@/lib/guide-images.json";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(_request: Request, context: { params: Promise<{ name: string }> }) {
  if (!canUseAdminTool(await viewer(), "advertisingDemo")) {
    return new Response(null, { status: 403, headers });
  }
  const { name } = await context.params;
  if (!Object.hasOwn(images, name)) return new Response(null, { status: 404, headers });
  const data = (images as Record<string, string>)[name];
  return new Response(Uint8Array.from(atob(data), c => c.charCodeAt(0)), {
    headers: { ...headers, "Content-Type": "image/webp" },
  });
}
