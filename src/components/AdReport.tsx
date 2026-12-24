"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import HelpTip from "./HelpTip";
import { deliveryColumns, scheduleColumns } from "@/lib/report-help";
export default function AdReport({ report, admin }: { report: any; admin: boolean }) {
  const router = useRouter(),
    [mode, setMode] = useState("demo");
  const rows = report.rows.filter((r: any) => !!r.demo === (mode === "demo"));
  const total = (key: string) =>
    rows.reduce((n: number, r: any) => n + r[key], 0);
  function download() {
    const cols = [
      "name",
      "placement",
      "scope",
      "targetShare",
      "opportunities",
      "served",
      "actualShare",
      "viewable",
      "clicks",
      "ctr",
    ];
    const csv = [cols, ...rows.map((r: any) => cols.map((c) => r[c] ?? ""))]
      .map((row) =>
        row
          .map(
            (v: any) =>
              '"' +
              String(v)
                .replace(/^([=+@-])/, "\t$1")
                .replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `advertising-${mode}-${report.until}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
  const percent = (value: any) => (value == null ? "—" : `${value}%`);
  const date = (value: string) =>
    value
      ? new Intl.DateTimeFormat("en-US", {
          timeZone: "UTC",
          month: "short",
          day: "numeric",
          year: "numeric",
        }).format(new Date(value.length === 10 ? value + "T00:00:00Z" : value))
      : "Not scheduled";
  return (
    <div className="report-content">
      <section className="report-toolbar" aria-label="Report controls">
        <div className="report-toolbar-actions">
          <label>
            Report activity
            <select value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="demo">Mock campaigns only</option>
              <option value="commercial">Commercial campaigns only</option>
            </select>
          </label>
          <div className="report-buttons">
            <button
              className="button button-outline"
              onClick={() => router.refresh()}
            >
              Refresh report
            </button>
            <button className="button button-outline" onClick={download}>
              Download CSV
            </button>
          </div>
        </div>
        <p className="report-period">
          {date(report.since)} – {date(report.until)}{" "}
          <span>· UTC · Last 30 calendar dates</span>
        </p>
        <p className="report-mode-note">
          {mode === "demo"
            ? "Mock activity includes development and QA traffic, including pause/rotation tests. No real sponsors or payments."
            : "Commercial activity excludes mock events. Delivery requires verified payment."}
        </p>
      </section>
      <section className="report-metrics" aria-label="Delivery totals">
        {[
          [
            "served",
            "Ads served",
            deliveryColumns[4][1],
            "Selected and returned",
          ],
          [
            "viewable",
            "Viewable ads",
            deliveryColumns[6][1],
            "Observed on screen",
          ],
          [
            "clicks",
            "Clicks",
            deliveryColumns[7][1],
            "Accepted ad-link redirects",
          ],
        ].map(([key, label, help, note]) => (
          <article className="report-metric" key={key}>
            <div className="report-metric-label">
              {label}
              <HelpTip label={label}>{help}</HelpTip>
            </div>
            <strong>{total(key).toLocaleString()}</strong>
            <p>{note}</p>
          </article>
        ))}
      </section>
      <section className="report-panel" aria-labelledby="delivery-title">
        <header className="report-section-heading">
          <div>
            <p className="eyebrow">Delivery breakdown</p>
            <h2 id="delivery-title">Performance by placement</h2>
          </div>
          <p>
            Use the ? buttons for definitions. On a small screen, scroll the
            table sideways.
          </p>
        </header>
        <div
          className="ad-report-table"
          role="region"
          aria-label="Delivery by placement"
          tabIndex={0}
        >
          <table>
            <caption className="sr-only">
              Campaign delivery for the selected activity type and report dates
            </caption>
            <thead>
              <tr>
                {deliveryColumns.map(([label, help], i) => (
                  <th
                    scope="col"
                    className={i > 1 ? "report-number" : ""}
                    key={label}
                  >
                    <span className="report-column-label">
                      {label}
                      <HelpTip label={label}>{help}</HelpTip>
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r: any) => (
                <tr key={`${r.campaign}:${r.placement}:${r.scope}`}>
                  <td>
                    <a
                      className="report-campaign-link"
                      href={"/admin/collections/campaigns/" + r.campaign}
                    >
                      {r.name}
                    </a>
                    <span className="report-subtitle">{r.placement}</span>
                  </td>
                  <td>
                    <span className="report-scope">
                      {r.scope === "*" ? "Sitewide" : r.scope}
                    </span>
                  </td>
                  <td className="report-number">{percent(r.targetShare)}</td>
                  <td className="report-number">
                    {r.opportunities.toLocaleString()}
                  </td>
                  <td className="report-number">{r.served.toLocaleString()}</td>
                  <td className="report-number">{percent(r.actualShare)}</td>
                  <td className="report-number">
                    {r.viewable.toLocaleString()}
                  </td>
                  <td className="report-number">{r.clicks.toLocaleString()}</td>
                  <td className="report-number">{percent(r.ctr)}</td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={9} className="report-empty">
                    No measured activity for this report yet. Open an eligible
                    page to start.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="report-panel-note">
          <strong>
            Booked share is the agreement. Actual share is the result in this
            date window.
          </strong>
          <p>
            Pauses, campaign dates and small samples can make them differ.
            Opportunities repeat for each campaign in the same placement; they
            are not unique visitors or a total to add across rows.
          </p>
          <a href={admin ? "/admin/tools/field-guide/#measurement" : "/admin/tools/field-guide/#editor-measurement"}>
            Read the measurement field guide ↗
          </a>
        </div>
      </section>
      <section className="report-panel" aria-labelledby="schedule-title">
        <header className="report-section-heading">
          <div>
            <p className="eyebrow">Booked inventory</p>
            <h2 id="schedule-title">Campaign schedule</h2>
          </div>
          <p>Schedules are shown separately from measured activity.</p>
        </header>
        <div
          className="ad-report-table report-schedule"
          role="region"
          aria-label="Campaign schedule"
          tabIndex={0}
        >
          <table>
            <caption className="sr-only">
              Campaign schedules and reserved placements for the selected
              activity type
            </caption>
            <thead>
              <tr>
                {scheduleColumns.map(([label, help]) => (
                  <th scope="col" key={label}>
                    <span className="report-column-label">
                      {label}
                      <HelpTip label={label}>{help}</HelpTip>
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {report.campaigns
                .filter((c: any) => c.demo === (mode === "demo"))
                .map((c: any) => (
                  <tr key={c.id}>
                    <td>
                      <a
                        className="report-campaign-link"
                        href={"/admin/collections/campaigns/" + c.id}
                      >
                        {c.name}
                      </a>
                      <span className="report-subtitle">{c.advertiser}</span>
                      <span className="report-subtitle">
                        {c.model} · {c.package}
                      </span>
                    </td>
                    <td>
                      <span
                        className={"report-status report-status-" + c.status}
                      >
                        {c.status}
                      </span>
                      <span className="report-subtitle">
                        {c.eligible
                          ? "Eligible during booked dates"
                          : "Not serving: check status, payment or inventory"}
                      </span>
                    </td>
                    <td>
                      <span className="report-date">{date(c.startsAt)}</span>
                      <span className="report-subtitle">
                        to {date(c.endsAt)} · end exclusive
                      </span>
                    </td>
                    <td>
                      <ul className="report-inventory-list">
                        {c.allocations.map((a: any, i: number) => (
                          <li key={i}>
                            <span>{a.placement}</span>
                            <strong>{percent(a.share)}</strong>
                          </li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="report-explainer">
        <div>
          <p className="eyebrow">A quick reference</p>
          <h2>How these numbers work</h2>
          <p>{report.methodology}</p>
        </div>
        <a
          className="button button-outline"
          href={admin ? "/admin/tools/field-guide/#delivery-model" : "/admin/tools/field-guide/#editor-delivery-model"}
        >
          Open the field guide ↗
        </a>
      </section>
    </div>
  );
}
