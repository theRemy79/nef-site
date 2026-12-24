"use client";
import { useEffect, useState } from "react";
import type { GuideEntry } from "@/lib/admin-guide";
import GuideScreenshot from "./GuideScreenshot";
import { deliveryColumns } from "@/lib/report-help";
const statusLabel = {
  working: "Available",
  partial: "Partly connected",
  disabled: "Not enabled",
  reference: "Reference / system-managed",
};
export default function AdminFieldGuide({
  entries,
}: {
  entries: GuideEntry[];
}) {
  const [query, setQuery] = useState(""),
    [status, setStatus] = useState("all"),
    [howTosOnly, setHowTosOnly] = useState(false),
    [printing, setPrinting] = useState(false);
  const visible = entries.filter(
    (e) =>
      (!howTosOnly || !!e.howTo) &&
      (status === "all" || e.status === status) &&
      [
        e.title,
        e.group,
        e.summary,
        ...e.paragraphs,
        ...(e.steps || []),
        ...(e.id === "measurement" ? deliveryColumns.flat() : []),
        e.howTo?.title || "",
        ...(e.howTo?.steps.map((s) => s.title + " " + s.instruction) || []),
        ...(e.limits || []),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const groups = [...new Set(visible.map((e) => e.group))];
  // Following a deep link always reveals its section, including after filtering.
  useEffect(() => {
    const reveal = () => {
      setQuery("");
      setStatus("all");
      setHowTosOnly(false);
      requestAnimationFrame(() => {
        const target = document.getElementById(location.hash.slice(1));
        if (target instanceof HTMLDetailsElement) target.open = true;
        target?.scrollIntoView();
      });
    };
    if (location.hash) reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);

  async function printGuide() {
    setPrinting(true);
    const details = Array.from(
      document.querySelectorAll<HTMLDetailsElement>(".guide-walkthrough"),
    );
    const previous = details.map((d) => d.open);
    details.forEach((d) => (d.open = true));
    try {
      const images = Array.from(
        document.querySelectorAll<HTMLImageElement>(
          ".guide-screenshot-open img",
        ),
      );
      await Promise.all(
        images.map(async (image) => {
          image.loading = "eager";
          try {
            await image.decode();
          } catch {}
        }),
      );
      window.print();
    } finally {
      details.forEach((d, i) => (d.open = previous[i]));
      setPrinting(false);
    }
  }
  return (
    <>
      <div className="guide-toolbar">
        <label>
          Search the field guide
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try campaigns, share, placements or drafts…"
          />
        </label>
        <label>
          Show status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All sections</option>
            {Object.entries(statusLabel).map(([key, label]) => (
              <option value={key} key={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button
          className="button button-outline"
          onClick={printGuide}
          disabled={printing}
        >
          {printing ? "Preparing screenshots…" : "Print / save PDF"}
        </button>
      </div>
      <label className="guide-howto-filter">
        <input
          type="checkbox"
          checked={howTosOnly}
          onChange={(e) => setHowTosOnly(e.target.checked)}
        />{" "}
        Show step-by-step how-tos only
      </label>
      <p className="guide-result-count" role="status">
        {visible.length} of {entries.length} sections shown. Expand a how-to for numbered
        steps and backend screenshots; select an image to enlarge it. Print
        includes the screenshots in the sections shown.
      </p>
      <div className="field-guide-layout">
        <nav className="field-guide-nav" aria-label="Field guide contents">
          {groups.map((group) => (
            <div key={group}>
              <h2>{group}</h2>
              {visible
                .filter((e) => e.group === group)
                .map((e) => (
                  <a key={e.id} href={"#" + e.id}>
                    {e.title}
                  </a>
                ))}
            </div>
          ))}
        </nav>
        <div className="field-guide-entries">
          {visible.map((e) => (
            <section className="field-guide-entry" id={e.id} key={e.id}>
              <div className="guide-entry-meta">
                <span className="eyebrow">{e.group}</span>
                <span className={"guide-status guide-status-" + e.status}>
                  {statusLabel[e.status]}
                </span>
              </div>
              <h2>{e.title}</h2>
              <p className="guide-entry-summary">{e.summary}</p>
              {e.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              {e.howTo && (
                <details className="guide-walkthrough" id={"howto-" + e.id}>
                  <summary>
                    <span className="guide-howto-kicker">
                      Step-by-step · Backend walkthrough
                    </span>
                    <strong>{e.howTo.title}</strong>
                    <span>
                      {e.howTo.steps.length} steps · screenshots included
                    </span>
                  </summary>
                  <div className="guide-howto-body">
                    <p className="guide-howto-goal">{e.howTo.goal}</p>
                    <ol className="guide-howto-steps">
                      {e.howTo.steps.map((step, i) => (
                        <li key={step.title}>
                          <span
                            className="guide-step-number"
                            aria-hidden="true"
                          >
                            {i + 1}
                          </span>
                          <div>
                            <h3>{step.title}</h3>
                            <p>{step.instruction}</p>
                            {step.image && (
                              <GuideScreenshot
                                name={step.image}
                                caption={step.caption || step.title}
                              />
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>
                    <p className="guide-howto-result">
                      <strong>Expected result:</strong> {e.howTo.result}
                    </p>
                    <p className="guide-capture-note">
                      Screenshots use local training records. No booking or payment was made.
                    </p>
                  </div>
                </details>
              )}
              {e.steps && (
                <ol>
                  {e.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              )}
              {e.limits && (
                <aside className="guide-limit">
                  <h3>Still to finish / keep in mind</h3>
                  <ul>
                    {e.limits.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </aside>
              )}
              {e.id === "measurement" && (
                <dl className="guide-glossary">
                  {deliveryColumns.map(([label, help]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{help}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="guide-entry-links">
                {e.collection && (
                  <a href={"/admin/collections/" + e.collection}>
                    Open {e.title} in Payload ↗
                  </a>
                )}
                {e.global && (
                  <a href={"/admin/globals/" + e.global}>
                    Open {e.title} in Payload ↗
                  </a>
                )}
                {e.links?.map((link) => (
                  <a key={link.href} href={link.href}>
                    {link.label} ↗
                  </a>
                ))}
                <a href="#main">Back to guide top ↑</a>
              </div>
            </section>
          ))}
          {!visible.length && (
            <section className="field-guide-entry">
              <h2>No matching sections</h2>
              <p>Try a different term or clear the status filter.</p>
              <button
                className="button button-outline"
                onClick={() => {
                  setQuery("");
                  setStatus("all");
                  setHowTosOnly(false);
                }}
              >
                Clear filters
              </button>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
