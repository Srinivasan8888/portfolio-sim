'use client'

interface Props {
  weights: number[]
  fineTuning: boolean
  setWeight: (i: number, v: number) => void
  toggleFineTuning: () => void
}

const MAX = 10

export default function GoalWeights({
  weights,
  fineTuning,
  setWeight,
  toggleFineTuning,
}: Props) {
  function cycle(i: number) {
    const w = weights[i]
    const next = fineTuning
      ? (w + 1) % (MAX + 1)
      : w + 2 > MAX
        ? 0
        : Math.min(MAX, w + 2)
    setWeight(i, next)
  }

  return (
    <div className="ps-goal">
      <div className="ps-goal-head">
        <span className="label">Importance per return multiple</span>
        <button
          type="button"
          onClick={toggleFineTuning}
          aria-pressed={fineTuning}
          className="ps-finetune"
        >
          <span className={`ps-finetune-dot ${fineTuning ? 'is-on' : ''}`} />
          Enable fine tuning
        </button>
      </div>

      <div className="ps-goal-bars">
        {weights.map((w, i) => {
          const h = (w / MAX) * 100
          return (
            <button
              key={i}
              type="button"
              onClick={() => cycle(i)}
              aria-label={`Weight for ${i + 1}x return, currently ${w}`}
              className="ps-goal-bar"
            >
              <span className="ps-goal-fill" style={{ height: `${h}%` }} />
              <span className="ps-goal-label">{i + 1}x</span>
            </button>
          )
        })}
      </div>

      {fineTuning && (
        <div className="ps-goal-fine">
          {weights.map((w, i) => (
            <label key={i} className="ps-goal-fine-cell">
              <span className="ps-goal-fine-label">{i + 1}x</span>
              <input
                type="number"
                min={0}
                max={MAX}
                value={w}
                onChange={(e) =>
                  setWeight(i, Math.max(0, Math.min(MAX, Number(e.target.value))))
                }
                aria-label={`Weight for ${i + 1}x return`}
                className="ps-goal-fine-input"
              />
            </label>
          ))}
        </div>
      )}

      <style jsx>{`
        .ps-goal-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }
        .ps-finetune {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: var(--font-body);
          font-size: 0.85rem;
          font-weight: 500;
          color: var(--ink-soft);
          background: transparent;
          border: 0;
          cursor: pointer;
          padding: 8px 12px;
          margin: -8px -12px;
          border-radius: var(--radius-md);
        }
        .ps-finetune:hover {
          background: var(--surface-soft);
          color: var(--ink);
        }
        .ps-finetune-dot {
          width: 18px;
          height: 18px;
          border-radius: var(--radius-pill);
          background: var(--rule-strong);
          position: relative;
          transition: background var(--dur-fast) var(--ease);
        }
        .ps-finetune-dot.is-on {
          background: var(--blue);
        }
        .ps-finetune-dot::after {
          content: '';
          position: absolute;
          inset: 4px;
          background: #fff;
          border-radius: var(--radius-pill);
          transform: scale(0);
          transition: transform var(--dur-fast) var(--ease);
        }
        .ps-finetune-dot.is-on::after {
          transform: scale(1);
        }

        .ps-goal-bars {
          display: grid;
          grid-template-columns: repeat(10, 1fr);
          gap: 4px;
          height: 140px;
          align-items: end;
        }
        .ps-goal-bar {
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          align-items: center;
          height: 100%;
          background: var(--surface-soft);
          border: 0;
          border-radius: var(--radius-sm);
          cursor: pointer;
          padding: 4px;
          overflow: hidden;
          transition: background var(--dur-fast) var(--ease);
        }
        .ps-goal-bar:hover {
          background: var(--blue-faint);
        }
        .ps-goal-fill {
          width: 100%;
          background: var(--blue);
          border-radius: var(--radius-sm);
          transition: height 200ms var(--ease);
          min-height: 4px;
        }
        .ps-goal-label {
          position: absolute;
          bottom: -22px;
          left: 0;
          right: 0;
          text-align: center;
          font-family: var(--font-mono);
          font-size: 0.7rem;
          color: var(--ink-muted);
        }

        .ps-goal-fine {
          margin-top: 36px;
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 8px;
        }
        @media (min-width: 720px) {
          .ps-goal-fine {
            grid-template-columns: repeat(10, 1fr);
          }
        }
        .ps-goal-fine-cell {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
        }
        .ps-goal-fine-label {
          font-family: var(--font-mono);
          font-size: 0.7rem;
          color: var(--ink-muted);
        }
        .ps-goal-fine-input {
          width: 100%;
          font-family: var(--font-mono);
          font-variant-numeric: tabular-nums;
          font-size: 0.95rem;
          text-align: center;
          padding: 8px 4px;
          background: var(--surface);
          border: 1px solid var(--rule);
          border-radius: var(--radius-sm);
          min-height: 40px;
        }
        .ps-goal-fine-input:focus {
          outline: none;
          border-color: var(--blue);
        }
      `}</style>
    </div>
  )
}
