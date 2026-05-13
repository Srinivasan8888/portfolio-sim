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
        <span className="label" style={{ color: 'var(--ink)' }}>Return target weighting</span>
        <button
          type="button"
          onClick={toggleFineTuning}
          aria-pressed={fineTuning}
          className="ps-finetune"
        >
          [{fineTuning ? '×' : ' '}] fine tune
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

      <div className="ps-goal-bars-mobile">
        {weights.map((w, i) => {
          const pct = (w / MAX) * 100
          return (
            <button
              key={i}
              type="button"
              onClick={() => cycle(i)}
              aria-label={`Weight for ${i + 1}x return, currently ${w}`}
              className="ps-goal-row"
            >
              <span className="ps-goal-row-label">{i + 1}x</span>
              <span className="ps-goal-row-track">
                <span className="ps-goal-row-fill" style={{ width: `${pct}%` }} />
              </span>
              <span className="ps-goal-row-val">{w}</span>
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

      <p className="ps-goal-hint">
        Tap a bar to cycle the weight. Higher weight on Nx tells the optimizer
        to favour that outcome.
      </p>

      <style jsx>{`
        .ps-goal-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 12px;
        }
        .ps-finetune {
          font-family: var(--mono);
          font-size: var(--fs-tag);
          text-transform: uppercase;
          letter-spacing: 0.18em;
          color: var(--ink-muted);
          background: transparent;
          border: 0;
          cursor: pointer;
          min-height: 36px;
          padding: 0 6px;
        }
        .ps-finetune:hover { color: var(--red); }

        /* Desktop horizontal 10 bars */
        .ps-goal-bars {
          display: none;
          grid-template-columns: repeat(10, 1fr);
          gap: 1px;
          height: 112px;
          align-items: end;
          margin-left: -1px;
        }
        @media (min-width: 640px) {
          .ps-goal-bars { display: grid; }
          .ps-goal-bars-mobile { display: none; }
        }
        .ps-goal-bar {
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          height: 100%;
          width: 100%;
          margin-left: -1px;
          background: var(--paper-dark);
          border: 1px solid var(--rule);
          cursor: pointer;
          padding: 0;
        }
        .ps-goal-bar:hover { border-color: var(--ink); }
        .ps-goal-fill {
          background: var(--red);
          transition: height 200ms var(--ease-out);
        }
        .ps-goal-label {
          position: absolute;
          left: 0;
          right: 0;
          bottom: -20px;
          font-family: var(--mono);
          font-variant-numeric: tabular-nums;
          font-size: var(--fs-tiny);
          text-transform: uppercase;
          letter-spacing: 0.18em;
          color: var(--ink-muted);
          text-align: center;
        }

        /* Mobile 2-col rows */
        .ps-goal-bars-mobile {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1px;
          margin-left: -1px;
          margin-top: -1px;
        }
        .ps-goal-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: -1px 0 0 -1px;
          padding: 8px 12px;
          min-height: 48px;
          background: var(--paper-dark);
          border: 1px solid var(--rule);
          cursor: pointer;
          text-align: left;
        }
        .ps-goal-row:hover { border-color: var(--ink); }
        .ps-goal-row-label {
          font-family: var(--mono);
          font-variant-numeric: tabular-nums;
          font-size: var(--fs-tag);
          text-transform: uppercase;
          letter-spacing: 0.18em;
          color: var(--ink-muted);
          width: 28px;
          flex-shrink: 0;
        }
        .ps-goal-row-track {
          position: relative;
          flex: 1;
          height: 8px;
          background: var(--paper);
          border: 1px solid var(--rule);
          overflow: hidden;
        }
        .ps-goal-row-fill {
          position: absolute;
          inset: 0 auto 0 0;
          background: var(--red);
          transition: width 200ms var(--ease-out);
        }
        .ps-goal-row-val {
          font-family: var(--mono);
          font-variant-numeric: tabular-nums;
          font-size: var(--fs-tag);
          color: var(--ink);
          width: 24px;
          text-align: right;
          flex-shrink: 0;
        }

        /* Fine-tune grid */
        .ps-goal-fine {
          margin-top: 32px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1px;
          margin-left: -1px;
        }
        @media (min-width: 640px) {
          .ps-goal-fine { grid-template-columns: repeat(10, 1fr); }
        }
        .ps-goal-fine-cell {
          display: flex;
          align-items: center;
          gap: 6px;
          margin: -1px 0 0 -1px;
          padding: 6px 10px;
          min-height: 44px;
          background: var(--paper);
          border: 1px solid var(--rule);
        }
        @media (min-width: 640px) {
          .ps-goal-fine-cell { flex-direction: column; padding: 4px 2px; gap: 2px; }
        }
        .ps-goal-fine-label {
          font-family: var(--mono);
          font-variant-numeric: tabular-nums;
          font-size: var(--fs-tag);
          text-transform: uppercase;
          letter-spacing: 0.18em;
          color: var(--ink-muted);
          width: 28px;
          flex-shrink: 0;
        }
        @media (min-width: 640px) {
          .ps-goal-fine-label { width: auto; order: 2; }
        }
        .ps-goal-fine-input {
          flex: 1;
          width: 100%;
          font-family: var(--mono);
          font-variant-numeric: tabular-nums;
          font-size: var(--fs-sub);
          text-align: center;
          background: var(--paper);
          border: 1px solid transparent;
          padding: 4px;
          min-height: 36px;
        }
        @media (min-width: 640px) {
          .ps-goal-fine-input { border-color: var(--rule); min-height: 44px; }
        }
        .ps-goal-fine-input:focus {
          outline: none;
          border-color: var(--ink);
        }

        .ps-goal-hint {
          margin-top: 24px;
          font-family: var(--body);
          font-size: var(--fs-meta);
          color: var(--ink-muted);
          line-height: 1.55;
          max-width: 60ch;
        }
      `}</style>
    </div>
  )
}
