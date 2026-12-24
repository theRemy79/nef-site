import { requireAdminTool } from "@/lib/require-admin-tool";
import { adminWalkthroughs } from "@/lib/admin-walkthroughs";
import { adminGuide, guideReviewed } from "@/lib/admin-guide";
import EditorHandbook from "@/components/EditorHandbook";
import AdminFieldGuide from "@/components/AdminFieldGuide";

export const metadata = { title: "Field guide" };

export default async function Page() {
  const user = await requireAdminTool("fieldGuide");
  return (
    <main id="main" className="operations-page admin-guide-page">
      <header className="operations-header operations-header-single">
        <h1>Field guide</h1>
        <p className="operations-intro">New England Fishing · Publishing, media and advertising.</p>
        <nav className="operations-links" aria-label="Guide sections">
          {user.role === "admin" && <a href="#administrator-walkthroughs">Administrator walkthroughs</a>}
          <a href="#editor-handbook">Editor handbook</a>
        </nav>
        <p className="guide-reviewed">Reviewed {guideReviewed}</p>
      </header>
      {user.role === "admin" && (
        <section id="administrator-walkthroughs" aria-label="Administrator walkthroughs">
          <AdminFieldGuide entries={adminGuide.map(entry => ({ ...entry, howTo: adminWalkthroughs[entry.id] }))} />
        </section>
      )}
      <EditorHandbook />
    </main>
  );
}
