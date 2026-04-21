import Link from 'next/link';

export default function HomePage() {
  return (
    <main>
      <div className="container">
        <section className="hero">
          <span className="eyebrow">Roofing estimator pilot</span>
          <div className="h1">Turn roofing intake into a draft estimate, spreadsheet, and branded PDF.</div>
          <p className="lead">
            This pilot is built for roofing contractors who want a structured intake form, file uploads,
            Google Drive storage, spreadsheet-based pricing, and polished proposal PDFs without manual re-entry.
          </p>
          <div className="btn-row">
            <Link className="btn btn-primary" href="/estimate/roofing">Start roofing estimate</Link>
            <a className="btn btn-secondary" href="#how-it-works">How it works</a>
          </div>
        </section>

        <section className="grid-2">
          <div className="card">
            <div className="badge">Pilot flow</div>
            <h2 className="section-title">What happens after submission</h2>
            <ul className="clean">
              <li>Photos and files are uploaded to a client-specific Google Drive folder.</li>
              <li>Structured inputs and free notes are normalized for pricing logic.</li>
              <li>A roofing estimate spreadsheet is generated from pricing rules.</li>
              <li>A branded PDF proposal is rendered through the Railway PDF service.</li>
              <li>Claude can interpret notes and draft assumptions and exclusions.</li>
            </ul>
            <div className="stats">
              <div className="stat"><strong>1</strong>Job type for v1: roofing only</div>
              <div className="stat"><strong>2</strong>Artifacts created: sheet + PDF</div>
              <div className="stat"><strong>3</strong>Core systems: Next.js + Google + Railway</div>
            </div>
          </div>
          <div className="card">
            <div className="kicker">Recommended positioning</div>
            <h2 className="section-title">Built for fast pilot validation</h2>
            <p className="lead" style={{ fontSize: 16 }}>
              Keep the first release narrow. Roofing only. Structured dropdowns plus free notes.
              Human-reviewed outputs. This reduces ambiguity, stabilizes pricing, and makes pilot learning faster.
            </p>
          </div>
        </section>

        <section id="how-it-works" style={{ marginTop: 32 }}>
          <div className="kicker">Workflow</div>
          <h2 className="section-title">Core product capabilities</h2>
          <div className="features">
            <div className="feature">
              <h3>Intake</h3>
              <p>Roofing-specific form fields, free notes, and file uploads for photos, inspections, and PDFs.</p>
            </div>
            <div className="feature">
              <h3>Estimate logic</h3>
              <p>Deterministic pricing using your roofing spreadsheet, with optional AI support for messy notes.</p>
            </div>
            <div className="feature">
              <h3>Outputs</h3>
              <p>Client files stored in Drive, editable spreadsheet output, and a polished PDF proposal draft.</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
