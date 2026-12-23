import AdPostingGuide from "@/components/AdPostingGuide";
import { requireAdvertisingStaff } from "@/lib/ad-tools";
import { advertisingReport } from "@/lib/ad-report";
import AdReport from "@/components/AdReport";

export const metadata = { title: "Advertising delivery & schedule | New England Fishing" };

export default async function Page() {
  const payload = await requireAdvertisingStaff("/admin/tools/advertising/");
  return <main id="main" className="operations-page advertising-report-page">
    <header className="operations-header">
      <div>
        <p className="eyebrow">Advertising operations</p>
        <h1>Advertising delivery &amp; schedule</h1>
        <p className="operations-intro">Review booked shares, campaign dates and measured delivery.</p>
        <nav className="operations-links" aria-label="Advertising tools">
          <a href="/admin/">Payload dashboard ↗</a>
          <a href="/admin/collections/advertisers">Manage advertisers ↗</a>
          <a href="/admin/collections/campaigns">Manage campaigns ↗</a>
          <a href="/admin/collections/placements">View placements ↗</a>
          <a href="/admin/tools/examples/advertising/">Try mock campaigns ↗</a>
        </nav>
      </div>
      <aside className="operations-guide-card" id="delivery-model">
        <h2>Book time and share</h2>
        <p>Reserve whole UTC days. The end date is exclusive. A shared campaign reserves its booked percentage and an exclusive campaign reserves 100%. Pausing retains the reservation.</p>
        <p>For a destination takeover, select exclusive delivery and fill the masthead, both side rails and the editorial banner. A background image is optional.</p>
        <a href="#measurement">How delivery is measured ↓</a>
      </aside>
    </header>
    <AdPostingGuide site="New England Fishing" golf={false} />
      <AdReport report={await advertisingReport(payload)} />
  </main>;
}
