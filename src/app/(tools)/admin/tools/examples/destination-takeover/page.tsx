import { requireAdminTool } from "@/lib/require-admin-tool";

export const metadata = { title: "Destination takeover preview" };

export default async function Page() {
  await requireAdminTool("takeoverDemo");
  return (
    <main id="main" className="operations-page">
      <header className="operations-header operations-header-single">
        <h1>Destination takeover preview</h1>
        <p className="operations-intro">An exclusive campaign reserves the masthead, both desktop rails and a middle banner for one destination. On mobile, the rails disappear and the banners use compact artwork.</p>
        <nav className="operations-links"><a href="/admin/tools/examples/advertising/">Back to advertising preview</a></nav>
      </header>
      <div className="tools-takeover-preview" aria-label="Sample Cape Cod takeover">
        <aside className="tools-example-rail">Left sponsor rail</aside>
        <div className="tools-takeover-content">
          <div className="tools-example-banner tools-example-masthead">Sample L.L.Bean masthead</div>
          <img src="/assets/cape-green.jpg" alt="Golf course on Cape Cod" />
          <h2>Cape Cod</h2>
          <div className="tools-example-banner">Sample middle banner</div>
        </div>
        <aside className="tools-example-rail">Right sponsor rail</aside>
      </div>
    </main>
  );
}
