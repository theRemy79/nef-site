"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
export type AdDeliveryState =
  "loading" | "ready" | "empty" | "unavailable" | "hidden" | "image-error";
function PublicAdSlot({
  placementKey,
  destination = "*",
  format = "leaderboard",
  onReady,
  onAdChange,
  onStateChange,
  refresh = 0,
}: {
  placementKey: string;
  destination?: string;
  format?: "leaderboard" | "rectangle" | "infeed";
  onReady?: (ready: boolean) => void;
  onAdChange?: (ad: any) => void;
  onStateChange?: (state: AdDeliveryState) => void;
  refresh?: number;
}) {
  const container = useRef<HTMLElement>(null),
    image = useRef<HTMLImageElement>(null);
  const [ad, setAd] = useState<any>(null),
    [done, setDone] = useState(false),
    [loaded, setLoaded] = useState(false),
    [artworkAttempt, setArtworkAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false,
      started = false;
    setDone(false);
    setAd(null);
    onAdChange?.(null);
    onStateChange?.("loading");
    setLoaded(false);
    setArtworkAttempt(0);
    const node = container.current;
    if (!node) return;
    const controller = new AbortController();
    let requestTimer: ReturnType<typeof setTimeout> | undefined;
    const hiddenTimer = setTimeout(() => {
      if (
        !cancelled &&
        !started &&
        (!node.getClientRects().length ||
          getComputedStyle(node).visibility === "hidden")
      ) {
        onStateChange?.("hidden");
        onReady?.(false);
      }
    }, 3000);
    const observer = new IntersectionObserver(
      (entries) => {
        if (started || !entries.some((e) => e.isIntersecting)) return;
        started = true;
        observer.disconnect();
        clearTimeout(hiddenTimer);
        requestTimer = setTimeout(() => controller.abort(), 12000);
        fetch("/ads/serve/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ placement: placementKey, destination }),
          cache: "no-store",
          signal: controller.signal,
        })
          .then((r) => {
            if (!r.ok) throw new Error("Delivery unavailable");
            return r.json();
          })
          .then((data) => {
            if (!cancelled) {
              setAd(data.ad);
              onAdChange?.(data.ad);
              setDone(true);
              onReady?.(!!data.ad);
              onStateChange?.(data.ad ? "ready" : "empty");
            }
          })
          .catch(() => {
            if (!cancelled) {
              setDone(true);
              onReady?.(false);
              onStateChange?.("unavailable");
            }
          })
          .finally(() => {
            if (requestTimer) clearTimeout(requestTimer);
          });
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => {
      cancelled = true;
      clearTimeout(hiddenTimer);
      if (requestTimer) clearTimeout(requestTimer);
      controller.abort();
      observer.disconnect();
    };
  }, [placementKey, destination, refresh]);
  useEffect(() => {
    const node = image.current;
    if (!node || !ad || !loaded) return;
    let timer: ReturnType<typeof setTimeout> | undefined,
      sent = false,
      visible = false;
    const reset = () => {
      if (timer) clearTimeout(timer);
      timer = undefined;
    };
    const check = () => {
      reset();
      if (visible && document.visibilityState === "visible" && !sent)
        timer = setTimeout(() => {
          sent = true;
          fetch("/ads/event/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token: ad.token }),
            keepalive: true,
          }).catch(() => {});
        }, 1000);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0].intersectionRatio >= 0.5;
        if (!node.getClientRects().length) {
          onStateChange?.("hidden");
          onReady?.(false);
        }
        check();
      },
      { threshold: [0, 0.5, 1] },
    );
    observer.observe(node);
    document.addEventListener("visibilitychange", check);
    return () => {
      reset();
      observer.disconnect();
      document.removeEventListener("visibilitychange", check);
    };
  }, [ad, loaded]);
  function artworkURL(value: string) {
    const url = new URL(value, window.location.origin);
    if (!url.pathname.endsWith("/")) url.pathname += "/";
    if (artworkAttempt) url.searchParams.set("retry", ad.token.split(".")[0]);
    return url.pathname + url.search;
  }

  const showArtwork = ad && artworkAttempt < 2;
  return (
    <aside
      ref={container}
      className={`live-ad live-ad-${format} ${showArtwork ? "has-ad" : done ? "ad-empty" : ""}`}
      data-placement={placementKey}
      data-campaign={ad?.campaign}
      aria-label="Advertisement"
    >
      {showArtwork ? (
        <>
          <small className="live-ad-label" style={{ visibility: loaded ? "visible" : "hidden" }}>
            ADVERTISEMENT
            {ad.demo ? ` · MOCK · ${ad.advertiser} · No brand partnership` : ""}
          </small>
          <a
            href={"/ads/click/?token=" + encodeURIComponent(ad.token)}
            target="_blank"
            rel="sponsored noopener noreferrer"
          >
            <picture>
              <source media="(max-width: 600px)" srcSet={artworkURL(ad.mobile)} />
              <img
                ref={image}
                src={artworkURL(ad.desktop)}
                alt={ad.alt}
                width={ad.width}
                height={ad.height}
                onLoad={() => {
                  if (image.current && !image.current.getClientRects().length) {
                    onStateChange?.("hidden");
                    onReady?.(false);
                  } else setLoaded(true);
                }}
                onError={() => {
                  setLoaded(false);
                  if (!artworkAttempt) {
                    setArtworkAttempt(1);
                    return;
                  }
                  setArtworkAttempt(2);
                  onStateChange?.("image-error");
                  onReady?.(false);
                }}
              />
            </picture>
          </a>
        </>
      ) : (
        <span className="ad-loading-space" aria-hidden="true" />
      )}
    </aside>
  );
}


export default function AdSlot(props: Parameters<typeof PublicAdSlot>[0]) {
  const path = usePathname();
  if (path?.startsWith("/preview/")) return null;
  return <PublicAdSlot {...props} />;
}
