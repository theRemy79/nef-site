import { requireAdminTool } from "@/lib/require-admin-tool";
import AdDemo from "@/components/AdDemo";
export const metadata = { title: "Advertising preview" };
export default async function Page() {
  await requireAdminTool("advertisingDemo");
  return (
    <main id="main" className="operations-page ad-demo-page">
      <header className="operations-header">
        <div>
          <p className="eyebrow">DEMO CAMPAIGNS · NOT REAL SPONSORSHIPS</p>
          <h1>
            Two brands.
            <br />
            One fair rotation.
          </h1>
          <p className="operations-intro">
            Preview shared rotation and an exclusive destination takeover with sample artwork.
          </p>
          <nav className="operations-links" aria-label="Demo resources">
            <a href="/admin/tools/advertising/">Delivery reporting (admin) ↗</a>
            <a href="/admin/tools/field-guide/#howto-campaigns">
              Backend campaign how-to (admin) ↗
            </a>
          </nav>
        </div>
        <aside className="operations-guide-card">
          <p className="eyebrow">LEARN BY DOING</p>
          <h2>Time and share.</h2>
          <p>
            Each sample sponsor gets half the banner opportunities in this illustration.
          </p>
          <a href="/admin/tools/field-guide/#delivery-model">
            Read the delivery field guide ↗
          </a>
        </aside>
      </header>
      <AdDemo />
      <section
        className="demo-panel demo-takeover"
        aria-labelledby="exclusive-demo-title"
      >
        <div>
          <p className="eyebrow">02 · EXCLUSIVE DELIVERY</p>
          <h2 id="exclusive-demo-title">One destination. One sponsor.</h2>
          <p>
            The mock L.L.Bean Cape Cod campaign reserves its masthead, both
            desktop rails and middle banner together at 100%. Mobile uses
            replacement banner artwork and hides the rails.
          </p>
          <a
            className="button"
            href="/admin/tools/examples/destination-takeover/"
          >
            Open the mock Cape Cod takeover ↗
          </a>
        </div>
        <aside className="demo-package-card">
          <span className="demo-share-label">MOCK L.L.BEAN PACKAGE</span>
          <strong>100% exclusive</strong>
          <ul>
            <li>Destination masthead</li>
            <li>Left and right desktop rails</li>
            <li>Destination middle banner</li>
          </ul>
          <p>
            No other campaign can reserve overlapping inventory in those slots
            and destination.
          </p>
        </aside>
      </section>
      <section className="demo-specifications" aria-labelledby="artwork-title">
        <header className="demo-section-heading">
          <p className="eyebrow">03 · PREPARE THE ARTWORK</p>
          <h2 id="artwork-title">The right fit for each space.</h2>
          <p>
            All dimensions are pixels. Upload PNG, JPEG or WebP with usage
            rights, alternative text and a destination URL. Both variants must
            match the booked placement.
          </p>
        </header>
        <div className="ad-spec-list">
          <article>
            <span className="demo-spec-label">DISPLAY</span>
            <h3>Banner</h3>
            <dl>
              <div>
                <dt>Desktop</dt>
                <dd>970 × 90</dd>
              </div>
              <div>
                <dt>Mobile</dt>
                <dd>320 × 100</dd>
              </div>
            </dl>
          </article>
          <article>
            <span className="demo-spec-label">SIDEBAR</span>
            <h3>Rectangle</h3>
            <dl>
              <div>
                <dt>Desktop</dt>
                <dd>300 × 250</dd>
              </div>
              <div>
                <dt>Mobile</dt>
                <dd>300 × 250</dd>
              </div>
            </dl>
          </article>
          <article>
            <span className="demo-spec-label">DESTINATION PACKAGE</span>
            <h3>Takeover</h3>
            <dl>
              <div>
                <dt>Masthead</dt>
                <dd>970 × 250</dd>
              </div>
              <div>
                <dt>Mobile masthead</dt>
                <dd>320 × 100</dd>
              </div>
              <div>
                <dt>Desktop rails</dt>
                <dd>160 × 600 each</dd>
              </div>
              <div>
                <dt>Middle banner</dt>
                <dd>970 × 90 / 320 × 100</dd>
              </div>
            </dl>
          </article>
        </div>
      </section>
      <aside className="demo-report-callout">
        <div>
          <h2>Delivery reporting</h2>
          <p>
            Delivery reporting shows measured campaign activity. The previews on this page run independently.
          </p>
        </div>
        <a className="button button-outline" href="/admin/tools/advertising/">
          Open delivery reporting ↗
        </a>
      </aside>
    </main>
  );
}
