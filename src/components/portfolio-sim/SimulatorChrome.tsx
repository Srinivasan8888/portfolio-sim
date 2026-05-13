'use client'

interface Props {
  view: 'intro' | 'simulator'
  onSwitchView: (v: 'intro' | 'simulator') => void
  onReset: () => void
}

export default function SimulatorChrome({ view, onSwitchView, onReset }: Props) {
  return (
    <header className="ps-chrome">
      <a
        href="#main-content"
        className="ps-chrome-skip"
      >
        Skip to main content
      </a>
      <div className="ps-chrome-inner">
        <button
          type="button"
          onClick={() => onSwitchView('intro')}
          className="ps-chrome-brand"
          aria-label="Portfolio Simulator, return to introduction"
        >
          <span aria-hidden="true" className="ps-chrome-mark">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
              <path d="M12 2 A10 10 0 0 1 12 22" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <circle cx="12" cy="12" r="2" fill="currentColor" />
            </svg>
          </span>
          <span className="ps-chrome-wordmark">
            <span className="ps-chrome-name">Portfolio Simulator</span>
            <span className="ps-chrome-tag">Monte-Carlo · early-stage VC</span>
          </span>
        </button>

        <nav className="ps-chrome-actions" aria-label="View controls">
          {view === 'simulator' ? (
            <>
              <button
                type="button"
                onClick={onReset}
                className="btn btn--ghost ps-chrome-btn"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => onSwitchView('intro')}
                className="btn ps-chrome-btn"
              >
                ← Configure
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onSwitchView('simulator')}
              className="btn btn--primary ps-chrome-btn"
            >
              Open simulator →
            </button>
          )}
        </nav>
      </div>

      <style jsx>{`
        .ps-chrome {
          position: sticky;
          top: 0;
          z-index: 50;
          background: var(--paper);
          border-bottom: 1px solid var(--rule);
        }
        .ps-chrome-skip {
          position: absolute;
          top: -200px;
          left: 12px;
          z-index: 100;
          font-family: var(--mono);
          font-size: var(--fs-btn);
          text-transform: uppercase;
          letter-spacing: 0.12em;
          padding: 10px 18px;
          background: var(--red);
          color: var(--paper);
          border: 1px solid var(--red);
          text-decoration: none;
        }
        .ps-chrome-skip:focus,
        .ps-chrome-skip:focus-visible {
          top: 8px;
          outline: 2px solid var(--ink);
          outline-offset: 2px;
        }
        .ps-chrome-inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 14px 24px;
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
          padding: 0;
          margin: 0;
          cursor: pointer;
          color: var(--ink);
          text-align: left;
        }
        .ps-chrome-brand:hover { color: var(--red); }
        .ps-chrome-brand:hover .ps-chrome-tag { color: var(--ink-muted); }
        .ps-chrome-mark {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border: 1px solid var(--ink);
          background: var(--paper);
          color: var(--ink);
          flex-shrink: 0;
        }
        .ps-chrome-brand:hover .ps-chrome-mark {
          background: var(--ink);
          color: var(--paper);
        }
        .ps-chrome-wordmark {
          display: flex;
          flex-direction: column;
          line-height: 1.1;
        }
        .ps-chrome-name {
          font-family: var(--serif);
          font-weight: 900;
          font-size: 1.05rem;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }
        .ps-chrome-tag {
          font-family: var(--mono);
          font-size: var(--fs-tag);
          text-transform: uppercase;
          letter-spacing: 0.18em;
          color: var(--ink-muted);
          margin-top: 4px;
        }
        @media (max-width: 540px) {
          .ps-chrome-tag { display: none; }
        }
        .ps-chrome-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .ps-chrome-btn {
          padding: 8px 14px;
          min-height: 40px;
        }
        @media (max-width: 540px) {
          .ps-chrome-btn { padding: 8px 10px; font-size: 0.65rem; }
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
        <div className="ps-footer-col">
          <div className="ps-footer-brand">Portfolio Simulator</div>
          <p className="ps-footer-blurb">
            A Monte-Carlo broadsheet on early-stage venture capital portfolio
            construction. Power-law returns, six factors, one optimum.
          </p>
        </div>
        <div className="ps-footer-col">
          <div className="ps-footer-label">Method</div>
          <ul className="ps-footer-list">
            <li>Power-law return distribution (historical buckets)</li>
            <li>5,000 simulations per candidate size</li>
            <li>16 portfolio sizes from 5 to 200 investments</li>
            <li>10:1 max-to-min ticket ratio for variable sizing</li>
          </ul>
        </div>
        <div className="ps-footer-col">
          <div className="ps-footer-label">Disclaimer</div>
          <p className="ps-footer-blurb">
            Informational and exploratory use only. Historical distributions
            are not a forecast. Calibrate the inputs to your own thesis before
            drawing conclusions.
          </p>
        </div>
      </div>
      <div className="ps-footer-bottom">
        <span>© {year} Portfolio Simulator</span>
        <span>Set in Playfair Display, Source Serif 4, JetBrains Mono</span>
      </div>

      <style jsx>{`
        .ps-footer {
          border-top: 2px solid var(--ink);
          background: var(--paper);
          margin-top: 64px;
        }
        .ps-footer-inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 40px 24px 24px;
          display: grid;
          grid-template-columns: 1fr;
          gap: 28px;
        }
        @media (min-width: 720px) {
          .ps-footer-inner {
            grid-template-columns: 1.4fr 1fr 1fr;
            gap: 40px;
          }
        }
        .ps-footer-brand {
          font-family: var(--serif);
          font-weight: 900;
          font-size: 1.15rem;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .ps-footer-blurb {
          margin-top: 10px;
          font-family: var(--body);
          font-size: var(--fs-meta);
          color: var(--ink-light);
          line-height: 1.55;
          max-width: 56ch;
        }
        .ps-footer-label {
          font-family: var(--mono);
          font-size: var(--fs-tag);
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: var(--ink);
          font-weight: 500;
          margin-bottom: 10px;
        }
        .ps-footer-list {
          margin: 0;
          padding: 0;
          list-style: none;
          font-family: var(--body);
          font-size: var(--fs-meta);
          color: var(--ink-light);
          line-height: 1.6;
        }
        .ps-footer-list li {
          position: relative;
          padding-left: 14px;
        }
        .ps-footer-list li::before {
          content: '·';
          position: absolute;
          left: 0;
          color: var(--red);
          font-weight: 700;
        }
        .ps-footer-bottom {
          max-width: 1280px;
          margin: 0 auto;
          padding: 18px 24px;
          border-top: 1px solid var(--rule);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          font-family: var(--mono);
          font-size: var(--fs-tag);
          text-transform: uppercase;
          letter-spacing: 0.18em;
          color: var(--ink-muted);
        }
      `}</style>
    </footer>
  )
}
