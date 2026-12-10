import config from "@payload-config";
import { getPayload } from "payload";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Article, Destination } from "../../../[[...path]]/content";
import EpisodeDetail from "@/components/EpisodeDetail";
import { placeOf, published } from "@/lib/editorial";
import { publishedEpisodes } from "@/lib/fishing-tv";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function Preview({ params }: { params: Promise<{ collection: string; id: string }> }) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  if (!user || !["admin", "editor"].includes(user.role)) notFound();
  const { collection, id } = await params;
  if (!["articles", "destinations", "episodes"].includes(collection) || !/^\d+$/.test(id)) notFound();
  const doc: any = await payload.findByID({ collection: collection as "articles" | "destinations" | "episodes", id, depth: 1, overrideAccess: true, disableErrors: true });
  if (!doc) notFound();
  const related = collection === "destinations" ? (await published()).stories.filter(story => placeOf(story)?.id === doc.id) : [];
  return (
    <>
      <aside className="shell staff-preview-notice" aria-label="Staff preview">
        <p>Staff preview · {doc.status === "published" ? "Published" : "Draft"}</p>
        <a href={`/admin/collections/${collection}/${id}`}>Return to editor</a>
      </aside>
      {collection === "articles" ? <Article story={doc} /> :
        collection === "destinations" ? <Destination location={doc} stories={related} /> :
        <EpisodeDetail current={doc} episodes={await publishedEpisodes()} />}
    </>
  );
}
