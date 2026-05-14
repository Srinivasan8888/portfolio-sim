'use client'

interface Props {
  view: 'intro' | 'simulator'
  onSwitchView: (v: 'intro' | 'simulator') => void
  onReset: () => void
}

export default function SimulatorChrome({ view, onSwitchView, onReset }: Props) {
  return (
    <header className="ps-chrome">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <div className="ps-chrome-inner">
        <button
          type="button"
          onClick={() => onSwitchView('intro')}
          className="ps-chrome-brand"
          aria-label="Portfolio Simulator, home"
        >
          <span aria-hidden="true" className="ps-chrome-mark">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="12" cy="12" r="3" fill="currentColor" />
            </svg>
          </span>
          <span className="ps-chrome-name">Portfolio Simulator</span>
        </button>

        <div className="ps-chrome-actions">
          {view === 'simulator' ? (
            <>
              <button type="button" onClick={onReset} className="btn btn--ghost">
                Reset
              </button>
              <button
                type="button"
                onClick={() => onSwitchView('intro')}
                className="btn"
              >
                Back to setup
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onSwitchView('simulator')}
              className="btn btn--primary"
            >
              Go to the simulator
            </button>
          )}
        </div>
      </div>

      <style jsx>{`
        .ps-chrome {
          position: sticky;
          top: 0;
          z-index: 50;
          background: rgba(247, 249, 252, 0.85);
          backdrop-filter: saturate(140%) blur(10px);
          -webkit-backdrop-filter: saturate(140%) blur(10px);
          border-bottom: 1px solid var(--rule);
        }
        .ps-chrome-inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 16px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }
        .ps-chrome-brand {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          background: transparent;
          border: 0;
          padding: 8px;
          margin: -8px;
          cursor: pointer;
          color: var(--ink);
          border-radius: var(--radius-md);
        }
        .ps-chrome-brand:hover {
          background: var(--surface-soft);
        }
        .ps-chrome-mark {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          background: var(--blue-faint);
          color: var(--blue-dark);
          border-radius: var(--radius-pill);
        }
        .ps-chrome-name {
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 1.05rem;
          letter-spacing: -0.01em;
        }
        .ps-chrome-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        @media (max-width: 540px) {
          .ps-chrome-name {
            display: none;
          }
        }
      `}</style>
    </header>
  )
}

export function SimulatorFooter() {
  const year = new Date().getFullYear()
  return (
    <footer className="ps-footer">
      <div className="ps-footer-inner">
        <p className="ps-footer-disclaimer">
          For exploratory and educational use. Historical return distributions
          do not guarantee future performance. Calibrate inputs to your own
          thesis before drawing conclusions.
        </p>
        <p className="ps-footer-meta">
          © {year} Portfolio Simulator · 2,000,000 Monte-Carlo runs at the optimum
        </p>
      </div>
      <style jsx>{`
        .ps-footer {
          margin-top: 96px;
          padding: 32px 0 56px;
          border-top: 1px solid var(--rule);
        }
        .ps-footer-inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 24px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        @media (min-width: 720px) {
          .ps-footer-inner {
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
            gap: 32px;
          }
        }
        .ps-footer-disclaimer {
          font-family: var(--font-body);
          font-size: 0.85rem;
          color: var(--ink-muted);
          line-height: 1.55;
          max-width: 60ch;
        }
        .ps-footer-meta {
          font-family: var(--font-body);
          font-size: 0.78rem;
          color: var(--ink-muted);
          letter-spacing: 0.02em;
          white-space: nowrap;
        }
      `}</style>
    </footer>
  )
}
