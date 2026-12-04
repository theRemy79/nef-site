"use client";
import { useState } from "react";
import AdSlot, { type AdDeliveryState } from "./AdSlot";
export default function AdDemo() {
  const [refresh, setRefresh] = useState(0),
    [busy, setBusy] = useState(true),
    [delivery, setDelivery] = useState<AdDeliveryState>("loading");
  return (
    <section
      className="demo-panel demo-shared"
      aria-labelledby="shared-demo-title"
    >
      <header className="demo-section-heading">
        <p className="eyebrow">01 · SHARED DELIVERY</p>
        <h2 id="shared-demo-title">Try a shared banner.</h2>
        <p>
          Each request below tries to select an ad from the active mock campaigns.
          There is no automatic timed refresh.
        </p>
      </header>
      <div className="demo-ad-stage">
        <AdSlot
          placementKey="demo-leaderboard"
          refresh={refresh}
          onReady={() => setBusy(false)}
          onStateChange={setDelivery}
        />
      </div>
      {["unavailable", "hidden", "image-error"].includes(delivery) && (
        <p className="notice" role="status">
          The demo banner could not be displayed. A browser ad blocker or
          privacy protection may be blocking it, or delivery may be unavailable.
          To review the mock advertising, allow this site in your blocker and
          reload. No viewable ad is counted unless the image loads and is
          visible.
        </p>
      )}
      {delivery === "empty" && (
        <p className="notice" role="status">
          No eligible mock banner was returned. Check Show design examples and
          the campaign’s status, dates and placement allocations.
        </p>
      )}
      <div className="demo-actions">
        <button
          className="button"
          disabled={busy}
          aria-busy={busy}
          onClick={() => {
            setBusy(true);
            setRefresh((r) => r + 1);
          }}
        >
          Load next demo opportunity
        </button>
        <p role="status">
          {busy
            ? "Selecting the next mock ad…"
            : delivery === "ready"
              ? "Banner selected. Ready for another opportunity."
              : "No banner displayed. You can retry the opportunity."}
        </p>
      </div>
      <ol className="demo-instructions">
        <li>
          <span>1</span>
          <div>
            <h3>Load an opportunity</h3>
            <p>
              Request a new selection. Booked shares apply over a complete, unchanged 100-opportunity cycle.
            </p>
          </div>
        </li>
        <li>
          <span>2</span>
          <div>
            <h3>Let it become viewable</h3>
            <p>
              Keep at least half the loaded artwork on screen for one continuous
              second in the active tab.
            </p>
          </div>
        </li>
        <li>
          <span>3</span>
          <div>
            <h3>Follow the result</h3>
            <p>
              Clicking an ad records a redirect to its campaign destination. Open
              the admin report and refresh to see the counts.
            </p>
          </div>
        </li>
      </ol>
      <p className="demo-footnote">
        An opportunity is not a unique person or a guaranteed view. All activity
        here belongs to mock campaigns.
      </p>
    </section>
  );
}
