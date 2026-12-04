import AdDemo from "@/components/AdDemo";
import { requireAdvertisingStaff } from "@/lib/ad-tools";
import { demoOriginAllowed } from "@/lib/ad-engine";

export const metadata = { title: "Advertising examples | New England Fishing" };

export default async function Page() {
  const payload = await requireAdvertisingStaff("/admin/tools/examples/advertising/");
  const site = payload.config.serverURL;
  const available = demoOriginAllowed(site, site, Boolean(payload.config.custom.demoAds));
  return <main className="operations-page ad-demo-page">
    <header className="operations-header"><div>
      <h1>Advertising examples</h1>
      <nav className="operations-links" aria-label="Advertising tools">
        <a href="/admin/tools/advertising/">Advertising delivery &amp; schedule ↗</a>
        <a href="/admin/globals/site-settings">Show design examples ↗</a>
      </nav>
    </div></header>
    {available ? <AdDemo /> : <p>Mock delivery is disabled on this host.</p>}
    <section className="demo-panel">
      <h2>Preview a destination takeover</h2>
      <p>When mock delivery is enabled, approve a mock exclusive campaign and open its selected destination. The masthead, rails, editorial banner and optional background appear in the guide.</p>
    </section>
  </main>;
}
