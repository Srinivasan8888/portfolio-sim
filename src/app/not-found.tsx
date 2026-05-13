import Link from 'next/link'

export const metadata = {
  title: 'Page not found',
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <div className="nf-wrap">
      <span className="nf-eyebrow">Error · 404</span>
      <h1 className="nf-title">Page not found</h1>
      <p className="nf-body">
        The page you were looking for is not here. It may have moved, or never
        existed in this fork.
      </p>
      <Link href="/" className="btn btn--primary">
        Back to the simulator
      </Link>

      <style>{`
        .nf-wrap {
          max-width: 560px;
          margin: 0 auto;
          padding: 96px 24px 64px;
          text-align: center;
        }
        .nf-eyebrow {
          font-family: var(--mono);
          font-size: var(--fs-tag);
          text-transform: uppercase;
          letter-spacing: 0.18em;
          color: var(--ink-muted);
        }
        .nf-title {
          font-family: var(--serif);
          font-weight: 900;
          font-size: clamp(2.4rem, 6vw, 3.2rem);
          letter-spacing: 0.04em;
          text-transform: uppercase;
          line-height: 1;
          margin: 16px 0;
        }
        .nf-body {
          font-family: var(--body);
          font-size: var(--fs-result);
          color: var(--ink-light);
          line-height: 1.6;
          margin-bottom: 28px;
        }
      `}</style>
    </div>
  )
}
