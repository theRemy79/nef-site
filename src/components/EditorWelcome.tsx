"use client";
import { useAuth } from "@payloadcms/ui";
import {
  adminTools,
  canUseAdminTool,
  type AdminToolKey,
} from "@/lib/admin-tools";
export function EditorWelcome() {
  const { user } = useAuth();
  return (
    <section
      style={{
        padding: 24,
        border: "1px solid var(--theme-elevation-150)",
        marginBottom: 24,
      }}
    >
      <h2>New England Fishing</h2>
      <p>
        Create a draft, select approved media, preview and publish. Use the
        guides and tools below for help with the current system.
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))",
          gap: 16,
          margin: "24px 0",
        }}
      >
        {(Object.keys(adminTools) as AdminToolKey[])
          .filter((key) => key !== "home" && canUseAdminTool(user, key))
          .map((key) => (
            <a
              key={key}
              href={adminTools[key].href}
              style={{
                padding: 16,
                border: "1px solid var(--theme-elevation-150)",
                borderRadius: 4,
                textDecoration: "none",
              }}
            >
              <strong>{adminTools[key].label}</strong>
              <p style={{ marginBottom: 0 }}>{adminTools[key].description}</p>
            </a>
          ))}
      </div>
      <a href="/" target="_blank" rel="noopener noreferrer">
        View the website ↗
      </a>
    </section>
  );
}
