"use client";

import { useId, useRef, useState } from "react";
import styles from "./ArticleImageDialog.module.css";

export default function ArticleImageDialog({
  src, alt, caption, credit,
}: {
  src: string;
  alt: string;
  caption?: string;
  credit?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const description = useId();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button ref={trigger} type="button" className={styles.trigger}
        aria-label={alt ? `Enlarge image: ${alt}` : "Enlarge image"}
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          setOpen(true);
        }}>
        <img src={src} alt={alt} loading="lazy" />
        <span className={styles.enlarge} aria-hidden="true">Enlarge ↗</span>
      </button>
      <dialog ref={dialog} className={styles.dialog} aria-label="Enlarged article image"
        aria-describedby={open && (caption || credit) ? description : undefined}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        onClose={() => {
          setOpen(false);
          trigger.current?.focus({ preventScroll: true });
        }}>
        <div className={styles.panel}>
          <button type="button" className={styles.close} onClick={() => dialog.current?.close()}>
            Close
          </button>
          {open && (
            <div className={styles.photo}>
              <img className={styles.largeImage} src={src} alt={alt} />
              {(caption || credit) && (
                <div className={styles.caption} id={description}>
                  {caption && <div>{caption}</div>}
                  {credit && <div className={styles.credit}>{credit}</div>}
                </div>
              )}
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
