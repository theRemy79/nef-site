import { redirect } from "next/navigation";
import { viewer } from "./ad-tools";
import {
  adminToolLogin,
  canUseAdminTool,
  type AdminToolKey,
} from "./admin-tools";
/** Page auth uses the actual Payload session. APIs/images retain 403 rather than returning login HTML. */
export async function requireAdminTool(key: AdminToolKey) {
  const user = await viewer();
  if (!user) redirect(adminToolLogin(key));
  if (!canUseAdminTool(user, key)) redirect("/admin/unauthorized");
  return user;
}
