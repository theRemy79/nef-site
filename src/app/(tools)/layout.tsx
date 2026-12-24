import type { Metadata } from "next";
import { viewer } from "@/lib/ad-tools";
import {
  adminTools,
  canUseAdminTool,
  type AdminToolKey,
} from "@/lib/admin-tools";
import "./operations.css";
import "./tools.css";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { default: "Admin tools", template: "%s · New England Fishing" },
  robots: { index: false, follow: false },
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await viewer();
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {user && (
          <header className="tools-shell">
            <div className="tools-shell-top">
              <strong>New England Fishing · Admin tools</strong>
              <a href="/admin/">← Payload dashboard</a>
            </div>
            <nav aria-label="Admin tools">
              {(Object.keys(adminTools) as AdminToolKey[])
                .filter((key) => canUseAdminTool(user, key))
                .map((key) => (
                  <a key={key} href={adminTools[key].href}>
                    {adminTools[key].label}
                  </a>
                ))}
            </nav>
          </header>
        )}
        {children}
      </body>
    </html>
  );
}
