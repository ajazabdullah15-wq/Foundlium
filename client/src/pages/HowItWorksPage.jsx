import React from 'react';
import { Link } from 'react-router-dom';

export function HowItWorksPage() {
  return (
    <div className="container">
      <h2>How Foundlium Works</h2>
      <p style={{ color: 'var(--muted)', maxWidth: '720px' }}>
        Foundlium makes recovering lost items straightforward and safe by combining searchable
        reports, ownership verification claims, and live community updates.
      </p>

      <section className="steps-grid">
        <div className="card">
          <div className="step-number">1</div>
          <h3>Report a Lost or Found Item</h3>
          <p>
            Create a free account and submit a clear report with the item category, location, date,
            and description. New reports appear instantly for everyone browsing Explore.
          </p>
        </div>

        <div className="card">
          <div className="step-number">2</div>
          <h3>Search &amp; Connect in Community</h3>
          <p>
            Use the Lost/Found filters and keyword search on Explore, or post sightings and ask
            questions in the live Community chat.
          </p>
        </div>

        <div className="card">
          <div className="step-number">3</div>
          <h3>Verify Ownership with a Claim</h3>
          <p>
            Instead of sharing private details publicly, owners submit a private claim describing
            unique marks, contents, or serial numbers for the finder to verify.
          </p>
        </div>

        <div className="card">
          <div className="step-number">4</div>
          <h3>Safe Handover &amp; Resolution</h3>
          <p>
            Once approved, arrange a handover in a busy public area such as a campus reception or
            library desk, then mark the claim as Returned.
          </p>
        </div>
      </section>

      <section className="card" style={{ marginBottom: '22px' }}>
        <h3 style={{ marginTop: 0 }}>Safety Tips for Returning Belongings</h3>
        <ul>
          <li>Always meet in a well-lit public location such as a campus reception or café.</li>
          <li>Never post passport numbers, bank card digits, or home addresses in public listings.</li>
          <li>Hold back one identifying detail (e.g. sticker or engraving) so the true owner can verify it.</li>
          <li>For official documents or high-value items, consider handing them to local security or police.</li>
        </ul>
      </section>

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <Link to="/report" className="btn btn-primary">
          Report an Item Now
        </Link>
        <Link to="/explore" className="btn btn-outline">
          Browse Explore
        </Link>
      </div>
    </div>
  );
}
