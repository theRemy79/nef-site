"use client";
import { useEffect, useRef, useState } from "react";
export default function GuideScreenshot({
  name,
  caption,
}: {
  name: string;
  caption: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    [open, setOpen] = useState(false),
    [failed, setFailed] = useState(false);
  const src = "/admin/tools/field-guide/images/" + encodeURIComponent(name);
  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);
  return (
    <figure className="guide-screenshot">
      <button
        className="guide-screenshot-open"
        type="button"
        aria-label={"Enlarge screenshot: " + caption}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        disabled={failed}
      >
        <img
          src={src}
          alt={caption}
          width={1360}
          height={1000}
          loading="lazy"
          onError={() => setFailed(true)}
        />
        <span>
          {failed
            ? "Screenshot unavailable; follow the written steps above."
            : "Select to enlarge the backend screenshot ↗"}
        </span>
      </button>
      <figcaption>{caption}</figcaption>
      <dialog
        ref={dialog}
        className="guide-lightbox"
        onCancel={() => setOpen(false)}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
        aria-label="Backend screenshot"
      >
        <header>
          <p>{caption}</p>
          <button
            className="button button-outline"
            type="button"
            onClick={() => setOpen(false)}
            autoFocus
          >
            Close screenshot
          </button>
        </header>
        {open && <img src={src} alt={caption} width={1360} height={1000} />}
        <p className="guide-lightbox-footer">
          <a href={src} target="_blank" rel="noopener noreferrer">
            Open original image in a new tab ↗
          </a>{" "}
          · Screenshots use UTC dates and local training/mock records.
        </p>
      </dialog>
    </figure>
  );
}
