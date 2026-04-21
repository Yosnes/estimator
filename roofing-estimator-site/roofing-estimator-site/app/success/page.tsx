import Link from 'next/link';

export default async function SuccessPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const project = typeof params.project === 'string' ? params.project : 'Project';
  const sheet = typeof params.sheet === 'string' ? params.sheet : '';
  const folder = typeof params.folder === 'string' ? params.folder : '';

  return (
    <main>
      <div className="container success-box">
        <div className="card">
          <div className="badge">Draft created</div>
          <h1 className="section-title">Estimate workflow completed for {project}</h1>
          <p className="lead" style={{ fontSize: 16 }}>
            The submission has been processed. Uploaded files were sent to the project folder, a spreadsheet was created,
            and the PDF service was triggered.
          </p>
          <div className="btn-row">
            {sheet ? <a className="btn btn-primary" href={sheet} target="_blank">Open spreadsheet</a> : null}
            <Link className="btn btn-secondary" href="/estimate/roofing">Create another estimate</Link>
          </div>
          <p className="footer-note" style={{ marginTop: 16 }}>
            Drive folder ID: {folder || 'not available'}
          </p>
        </div>
      </div>
    </main>
  );
}
