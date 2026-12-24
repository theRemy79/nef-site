export default function EditorHandbook() {
  return (
    <article id="editor-handbook" className="tools-handbook">
      <h2>New England Fishing editor handbook</h2>
      <nav className="operations-links" aria-label="Handbook sections">
        <a href="#editor-story">Articles</a>
        <a href="#editor-media">Media</a>
        <a href="#editor-location">Destinations</a>
        <a href="#editor-watch">Watch</a>
        <a href="#editor-delivery-model">Campaigns</a>
        <a href="#editor-measurement">Reports</a>
      </nav>
      <h3 id="editor-story">From draft to publication</h3>
      <ol>
        <li>Open <a href="/admin/collections/articles">Articles</a> and choose Create new. Start in Draft. Keep an existing story’s URL unchanged.</li>
        <li>Enter a clear headline, summary and publication date. Use headings to organize the body and check the author and photo credits.</li>
        <li>Choose a cleared cover, add a caption and review the crop. Check the public path, destination and search preview.</li>
        <li>Save the draft. Open Preview and check links, images and layout on a phone and desktop. Set Published and save only after approval.</li>
        <li>Open the public URL and verify the story appears in the intended index. Correct published content in place to preserve links.</li>
      </ol>
      <h3 id="editor-media">Prepare media</h3>
      <p>Search <a href="/admin/collections/media">Media</a> before uploading a duplicate. Use descriptive filenames and alt text. Verify usage rights and credits. Replacing a shared file can affect several stories.</p>
      <h3 id="editor-location">Connect a destination</h3>
      <p>Check <a href="/admin/collections/destinations">Destinations</a> for an existing record. For a new location, enter its title, state, path and both map coordinates. Publish the destination before linking a story. Check nearby listings for relevance.</p>
      <h3 id="editor-watch">Publish a video</h3>
      <p>In <a href="/admin/collections/episodes">Episodes</a>, enter the video ID, title, description and cover. Test playback and verify the episode on <a href="/watch/">Watch</a> after publishing.</p>
      <h3 id="editor-delivery-model">Book a campaign</h3>
      <ol>
        <li>Check the <a href="/admin/tools/advertising/">schedule</a> and <a href="/admin/collections/placements">placement</a> before quoting. Repeat the booking for each publication.</li>
        <li>Find the <a href="/admin/collections/advertisers">advertiser</a>. Confirm it is active and leave Demo off for a commercial booking. Upload both rights-cleared designs at the exact sizes.</li>
        <li>Start a <a href="/admin/collections/campaigns/create">campaign</a> as Requested. Record the brief and contact details. Ask an administrator to confirm the payer. Enter the price in dollars, such as $1,250.00.</li>
        <li>Use Allocations to select the placement, percentage and desktop and mobile artwork. Shared reserves a percentage of opportunities. Exclusive reserves all of them. A takeover requires one destination, masthead, both rails and middle banner.</li>
        <li>Check the full landing URL, dates and artwork before approval. The end is exclusive. For June 30 coverage, use July 1 at 00:00 UTC as the end.</li>
        <li>Approval reserves capacity. Commercial delivery also requires a verified paid order, active placement and advertiser, and current dates. Pausing retains inventory. Cancellation releases it.</li>
      </ol>
      <h3 id="editor-measurement">Read delivery and export</h3>
      <p>Select Commercial campaigns only, refresh and confirm the last 30 UTC dates. Served counts selections. Viewable requires half the artwork visible for one continuous second. Clicks count redirects. CTR is clicks divided by served ads. These figures do not measure unique visitors.</p>
      <p>Compare booked and actual share. Do not add repeated opportunity totals across rows. Use Download CSV to export the selected activity.</p>
      <a href="#main">Back to guide top ↑</a>
    </article>
  );
}
