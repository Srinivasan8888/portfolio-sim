import Card from './Card'

interface Props {
  probabilities: number[]
}

function toneStyle(p: number): { background: string; color: string } {
  if (p >= 0.5) return { background: 'var(--red)', color: 'var(--paper)' }
  if (p >= 0.25) return { background: 'var(--red-dark)', color: 'var(--paper)' }
  if (p >= 0.1) return { background: 'rgba(210, 25, 5, 0.28)', color: 'var(--ink)' }
  if (p >= 0.05) return { background: 'rgba(210, 25, 5, 0.16)', color: 'var(--ink)' }
  if (p >= 0.01) return { background: 'rgba(210, 25, 5, 0.08)', color: 'var(--ink-light)' }
  return { background: 'var(--paper-dark)', color: 'var(--ink-muted)' }
}

export default function ProbabilityStrip({ probabilities }: Props) {
  return (
    <Card
      title="Probability Ladder"
      counter="P(return ≥ Nx)"
      headingId="prob-strip-heading"
      bodyTone="paper"
      bodyPadding="0"
    >
      <div className="ps-prob">
        {probabilities.map((p, i) => {
          const style = toneStyle(p)
          return (
            <div key={i} className="ps-prob-cell" style={style}>
              <div className="ps-prob-mult">{i + 1}x</div>
              <div className="ps-prob-pct">{(p * 100).toFixed(1)}%</div>
            </div>
          )
        })}
        <style jsx>{`
          .ps-prob {
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            margin-left: -1px;
          }
          @media (min-width: 640px) {
            .ps-prob { grid-template-columns: repeat(10, 1fr); }
          }
          .ps-prob-cell {
            border: 1px solid var(--rule);
            margin-left: -1px;
            text-align: center;
            padding: 12px 4px;
            min-height: 64px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
          }
          .ps-prob-mult {
            font-family: var(--mono);
            font-variant-numeric: tabular-nums;
            font-size: var(--fs-tiny);
            text-transform: uppercase;
            letter-spacing: 0.18em;
            opacity: 0.7;
          }
          .ps-prob-pct {
            font-family: var(--mono);
            font-variant-numeric: tabular-nums;
            font-size: var(--fs-sub);
            font-weight: 500;
            margin-top: 4px;
          }
        `}</style>
      </div>
    </Card>
  )
}
