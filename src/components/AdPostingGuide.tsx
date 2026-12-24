import styles from "./AdPostingGuide.module.css";

export default function AdPostingGuide({ site, golf }: { site: string; golf: boolean }) {
  return (
    <section className={styles.guide} aria-label="Post an ad">
      <header>
        <h2>Post an ad</h2>
        <span>{site} only · Repeat on each booked site</span>
      </header>
      <ol>
        <li><a href="/admin/collections/placements">Check placement</a>
          <p>Check the active slot and both sizes. Home leaderboard uses 970 × 90 and 320 × 100.</p>
        </li>
        <li><a href="/admin/collections/advertisers">Find advertiser</a>
          <p>Reuse the company or create it once. Check Active and leave Demo off.</p>
        </li>
        <li><a href="/admin/collections/media/create">Upload artwork</a>
          <p>Save both files separately with alt text and confirmed rights.{golf ? " Add credit and rights notes." : " Use distinct filenames."}</p>
        </li>
        <li><a href="/admin/collections/campaigns/create">Create campaign</a>
          <p>Save as requested. Add an allocation with placement, share and both images.</p>
        </li>
      </ol>
      <details>
        <summary>Before you approve and how to check delivery</summary>
        <p>Complete the business name, contact email and brief. For a homepage ad, leave Destination blank. Use the placement inside Allocations. The separate Placement and Creative fields are for older records.</p>
        <p>Enter the agreed dates and quote in dollars. The end is exclusive and every UTC day touched counts toward capacity. Check the full landing URL, then check Creative Approved and save with status approved.</p>
        <p>Approval reserves inventory. Commercial delivery requires a verified paid order, active advertiser and placement, and current dates. Check Commercial campaigns only below. Pause keeps the reservation. Cancel releases it.</p>
        <p>{golf ? "Watch banner appears on Articles. Partners banner appears on Partners." : "Watch banner appears on the Watch index. There is no Partners banner on this site."} Use the demo lab only for practice.</p>
      </details>
    </section>
  );
}
