"use client";

import { Thumbnail, useConfig, useListDrawerContext, useListQuery } from "@payloadcms/ui";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./MediaLibraryView.module.css";

type View = "list" | "grid";
const preferenceKey = "payload-media-library-view";

export function MediaLibraryView() {
  const { config } = useConfig();
  const pathname = usePathname();
  const { isInDrawer, onSelect } = useListDrawerContext();
  const { collectionSlug, data, isGroupingBy } = useListQuery();
  const [view, setView] = useState<View>("list");
  const mediaPath = `${config.routes.admin}/collections/media`;

  useEffect(() => {
    try {
      if (localStorage.getItem(preferenceKey) === "grid") setView("grid");
    } catch {}
  }, []);

  function choose(next: View) {
    setView(next);
    try {
      localStorage.setItem(preferenceKey, next);
    } catch {}
  }

  const supportedView = isInDrawer ? Boolean(onSelect) : pathname?.replace(/\/$/, "") === mediaPath;
  if (collectionSlug !== "media" || !supportedView || isGroupingBy) return null;

  return (
    <section className={styles.view} data-media-library-view={view} aria-label="Media display">
      <div className={styles.switcher} role="group" aria-label="Media view">
        <button type="button" aria-pressed={view === "list"} onClick={() => choose("list")}>List</button>
        <button type="button" aria-pressed={view === "grid"} onClick={() => choose("grid")}>Grid</button>
      </div>
      {view === "grid" && Boolean(data?.docs.length) && (
        <ul className={styles.grid}>
          {data?.docs.map((doc) => {
            const filename = doc.filename || `Media ${doc.id}`;
            const preview = doc.mimeType?.startsWith("image/") ? doc.thumbnailURL || doc.url : undefined;
            const contents = (
              <>
                <Thumbnail doc={doc} fileSrc={preview} loading="lazy" size="expand" />
                <span className={styles.filename}>{filename}</span>
              </>
            );
            return (
              <li key={doc.id}>
                {isInDrawer ? (
                  <button type="button" className={styles.card} onClick={() => onSelect?.({
                    collectionSlug: "media", doc, docID: doc.id,
                  })}>{contents}</button>
                ) : (
                  <Link className={styles.card} href={`${mediaPath}/${encodeURIComponent(String(doc.id))}`}>
                    {contents}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
