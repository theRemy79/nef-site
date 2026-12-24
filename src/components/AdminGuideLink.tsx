"use client";
import { useAuth } from "@payloadcms/ui";
import {
  adminTools,
  canUseAdminTool,
  type AdminToolKey,
} from "@/lib/admin-tools";
export function AdminGuideLink() {
  const { user } = useAuth();
  return (
    <nav aria-label="Admin tools" style={{ margin: "12px 0 24px" }}>
      {(Object.keys(adminTools) as AdminToolKey[])
        .filter((key) => canUseAdminTool(user, key))
        .map((key) => (
          <a
            key={key}
            href={adminTools[key].href}
            style={{ display: "block", padding: "8px 12px" }}
          >
            {adminTools[key].label}
          </a>
        ))}
    </nav>
  );
}
