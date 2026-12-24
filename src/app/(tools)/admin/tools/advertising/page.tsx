import AdPostingGuide from "@/components/AdPostingGuide";
import { requireAdminTool } from "@/lib/require-admin-tool";
import { cms } from "@/lib/ad-tools";
import { advertisingReport } from "@/lib/ad-report";
import AdReport from "@/components/AdReport";
export const metadata = { title: "Advertising delivery & schedule" };
export default async function Page() {
  const user = await requireAdminTool("advertising");
  const report = await advertisingReport(await cms());
  return (
    <main id="main" className="operations-page advertising-report-page">
      <header className="operations-header">
        <div>
          <p className="eyebrow">ADVERTISING OPERATIONS</p>
          <h1>Advertising delivery &amp; schedule</h1>
          <p className="operations-intro">
            Sell an agreed period and share of eligible placements. Audience
            size and clicks are measured outcomes, not guarantees.
          </p>
          <nav className="operations-links" aria-label="Advertising tools">
            {user.role === "admin" && <a href="/admin/tools/examples/advertising/">Preview advertising examples ↗</a>}
            <a href="/admin/collections/advertisers">Manage advertisers ↗</a>
            <a href="/admin/collections/campaigns">Manage campaigns ↗</a>
          </nav>
        </div>
        <aside className="operations-guide-card">
          <p className="eyebrow">FOR ADVERTISING STAFF</p>
          <h2>Keep the field guide close.</h2>
          <p>
            Understand delivery, read each metric and find out what every
            Payload section does today.
          </p>
          {user.role === "admin"
            ? <a href="/admin/tools/field-guide/">Open the admin field guide ↗</a>
            : <a href="/admin/tools/field-guide/#editor-handbook">Open the editor handbook ↗</a>}
        </aside>
      </header>
      <AdPostingGuide site="New England Fishing" golf={false} />
      <AdReport report={report} admin={user.role === "admin"} />
    </main>
  );
}
