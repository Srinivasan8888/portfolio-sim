interface Props {
  probabilities: number[]
}

function intensity(p: number): { bg: string; color: string } {
  if (p >= 0.5) return { bg: 'var(--blue-dark)', color: '#fff' }
  if (p >= 0.25) return { bg: 'var(--blue)', color: '#fff' }
  if (p >= 0.1) return { bg: 'var(--blue-light)', color: '#fff' }
  if (p >= 0.05) return { bg: 'var(--blue-lighter)', color: 'var(--ink)' }
  if (p >= 0.01) return { bg: 'var(--blue-faint)', color: 'var(--ink-soft)' }
  return { bg: 'var(--surface-soft)', color: 'var(--ink-muted)' }
}

export default function ProbabilityStrip({ probabilities }: Props) {
  return (
    <section aria-labelledby="prob-heading">
      <header className="ps-prob-head">
        <h2 id="prob-heading" className="ps-prob-title">
          Probability of returning at least
        </h2>
        <span className="ps-prob-sub">across the portfolio multiple</span>
      </header>
      <div className="ps-prob-grid">
        {probabilities.map((p, i) => {
          const style = intensity(p)
          return (
            <div
              key={i}
              className="ps-prob-cell"
              style={{ background: style.bg, color: style.color }}
            >
              <span className="ps-prob-mult">{i + 1}x</span>
              <span className="ps-prob-pct">{(p * 100).toFixed(1)}%</span>
            </div>
          )
        })}
      </div>

      <style jsx>{`
        .ps-prob-head {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 16px;
        }
        .ps-prob-title {
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 1.05rem;
          color: var(--ink);
          letter-spacing: -0.01em;
        }
        .ps-prob-sub {
          font-family: var(--font-body);
          font-size: 0.85rem;
          color: var(--ink-muted);
        }
        .ps-prob-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 6px;
        }
        @media (min-width: 640px) {
          .ps-prob-grid {
            grid-template-columns: repeat(10, 1fr);
          }
        }
        .ps-prob-cell {
          padding: 16px 8px;
          border-radius: var(--radius-md);
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 76px;
          transition: transform var(--dur-fast) var(--ease);
        }
        .ps-prob-cell:hover {
          transform: translateY(-2px);
        }
        .ps-prob-mult {
          font-family: var(--font-mono);
          font-variant-numeric: tabular-nums;
          font-size: 0.75rem;
          letter-spacing: 0.04em;
          opacity: 0.78;
        }
        .ps-prob-pct {
          font-family: var(--font-display);
          font-variant-numeric: tabular-nums;
          font-weight: 700;
          font-size: 0.98rem;
          margin-top: 6px;
          letter-spacing: -0.01em;
        }
      `}</style>
    </section>
  )
}
