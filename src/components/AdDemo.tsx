"use client";

import { useState } from "react";

const sponsors = ["Titleist", "L.L.Bean"] as const;

export default function AdDemo() {
  const [selected, setSelected] = useState(0);
  return (
    <section className="demo-panel demo-shared" aria-labelledby="shared-demo-title">
      <header className="demo-section-heading">
        <h2 id="shared-demo-title">Shared banner preview</h2>
        <p>Each sample sponsor has a 50% share. Use the button to alternate opportunities.</p>
      </header>
      <div className="demo-ad-stage" aria-live="polite">
        {selected === 0 ? (
          <picture>
            <source media="(max-width: 600px)" srcSet="/assets/advertising/titleist/titleist-example-320x100.png" />
            <img src="/assets/advertising/titleist/titleist-example-970x90.png" alt="Sample Titleist banner" />
          </picture>
        ) : (
          <div className="tools-example-banner"><strong>Sample L.L.Bean banner</strong></div>
        )}
      </div>
      <p role="status">Selected sponsor: {sponsors[selected]}</p>
      <button className="button" onClick={() => setSelected((current) => 1 - current)}>
        Load next demo opportunity
      </button>
    </section>
  );
}
