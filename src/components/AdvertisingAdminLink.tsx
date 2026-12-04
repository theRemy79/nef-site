import { isStaff } from "@/lib/ad-access";
import type { ServerProps } from "payload";

export default function AdvertisingAdminLink({ user }: ServerProps) {
  if (!isStaff({ user: user ?? null })) return null;
  return <div className="nav-group">
    <a className="nav__link" href="/admin/tools/advertising/">Advertising delivery &amp; schedule</a>
  </div>;
}
