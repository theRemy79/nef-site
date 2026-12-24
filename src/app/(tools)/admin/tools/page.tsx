import { requireAdminTool } from "@/lib/require-admin-tool";
import {
  adminTools,
  canUseAdminTool,
  type AdminToolKey,
} from "@/lib/admin-tools";
export default async function Page() {
  const user = await requireAdminTool("home");
  return (
    <main id="main" className="operations-page">
      <p className="eyebrow">PAYLOAD WORKSPACE</p>
      <h1>Admin tools</h1>
      <p>
        Guides, reporting and development examples. Access follows your Payload
        account role.
      </p>
      <div className="tools-cards">
        {(Object.keys(adminTools) as AdminToolKey[])
          .filter((key) => key !== "home" && canUseAdminTool(user, key))
          .map((key) => (
            <a className="tools-card" key={key} href={adminTools[key].href}>
              <h2>{adminTools[key].label}</h2>
              <p>{adminTools[key].description}</p>
            </a>
          ))}
      </div>
    </main>
  );
}
