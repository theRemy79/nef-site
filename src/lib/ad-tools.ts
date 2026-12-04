import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getPayload } from "payload";
import config from "@payload-config";
import { isStaff } from "./ad-access";

export async function requireAdvertisingStaff(path: string) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  if (!user) redirect("/admin/login?redirect=" + encodeURIComponent(path));
  if (!isStaff({ user })) redirect("/admin/unauthorized");
  return payload;
}
