'use client'

import { useEffect, useRef } from 'react'

interface Props {
  weights: number[]
  fineTuning: boolean
  setWeights: (next: number[]) => void
  toggleFineTuning: () => void
}

// Match the reference (portfolio-simulator.moonfire.com): 0–100 range, default 50.
// The simulator normalises weights against their sum, so the absolute scale
// doesn't affect the math — but 101 stops gives the cascade the same feel as
// the reference (vs. the coarse 11 stops we had before).
const MAX = 100

// Drag one slider, neighbors cascade along a 4-step linear falloff.
function falloff(k: number): number {
  return Math.max(0, 1 - k * 0.25)
}

function clampFloat(v: number): number {
  return v < 0 ? 0 : v > MAX ? MAX : v
}

function arraysEqual(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false
  return true
}

export default function GoalWeights({
  weights,
  fineTuning,
  setWeights,
  toggleFineTuning,
}: Props) {
  // Float-precision mirror of `weights`. The cascade math always runs against
  // this, and we round only when handing values back to the parent. That keeps
  // round-trip drags exact: drag 1x up, drag it back to 50, every neighbor
  // returns to 50. Storing only integers would accumulate Math.round bias
  // across drag/release/drag cycles (50→51→51→… staircase artifacts).
  const floatRef = useRef<number[]>(weights.map(Number))

  // Snapshot of `floatRef` at the moment the user grabbed a slider. Cleared
  // on pointer-up / blur.
  const anchorRef = useRef<number[] | null>(null)

  // If the parent passes in weights that don't match our rounded float state,
  // it's an external change (e.g. someone wired up a "reset" button) — sync.
  // During an active drag we skip this so our own intermediate setWeights
  // calls don't clobber the precise float state.
  useEffect(() => {
    if (anchorRef.current) return
    const rounded = floatRef.current.map(Math.round)
    if (!arraysEqual(rounded, weights)) {
      floatRef.current = weights.map(Number)
    }
  }, [weights])

  function captureAnchor() {
    if (!anchorRef.current) anchorRef.current = floatRef.current.slice()
  }

  function releaseAnchor() {
    anchorRef.current = null
  }

  function handle(i: number, raw: number) {
    const v = Math.max(0, Math.min(MAX, raw))
    if (fineTuning) {
      const next = floatRef.current.slice()
      next[i] = v
      floatRef.current = next
      setWeights(next.map(Math.round))
      return
    }
    const anchor = anchorRef.current ?? floatRef.current
    const delta = v - anchor[i]
    const nextFloat = anchor.map((w, j) =>
      clampFloat(w + delta * falloff(Math.abs(j - i))),
    )
    floatRef.current = nextFloat
    setWeights(nextFloat.map(Math.round))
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

      <p className="ps-goal-hint">
        {fineTuning
          ? 'Fine tuning is on — each slider moves on its own.'
          : 'Drag any slider; nearby multiples shift along with it.'}
      </p>

      <div className="ps-goal-rows">
        {weights.map((w, i) => (
          <div key={i} className="ps-goal-row">
            <span className="ps-goal-mult">{i + 1}x</span>
            <span className="ps-goal-track">
              <span
                className="ps-goal-fill"
                style={{ width: `${(w / MAX) * 100}%` }}
                aria-hidden="true"
              />
              <input
                type="range"
                min={0}
                max={MAX}
                step={1}
                value={w}
                onPointerDown={captureAnchor}
                onPointerUp={releaseAnchor}
                onPointerCancel={releaseAnchor}
                onFocus={captureAnchor}
                onBlur={releaseAnchor}
                onKeyDown={captureAnchor}
                onChange={(e) => handle(i, Number(e.target.value))}
                aria-label={`Importance of reaching ${i + 1}x return`}
                aria-valuetext={`${w} of ${MAX}`}
              />
            </span>
            <span className="ps-goal-val">{w}</span>
          </div>
        ))}
      </div>

      <style jsx>{`
        .ps-goal {
          width: 100%;
        }
        .ps-goal-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 4px;
        }
        .ps-finetune {
          display: inline-flex;
          align-items: center;
          gap: 10px;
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
          position: relative;
          width: 36px;
          height: 20px;
          border-radius: var(--radius-pill);
          background: var(--rule-strong);
          transition: background var(--dur-fast) var(--ease);
        }
        .ps-finetune-dot::after {
          content: '';
          position: absolute;
          left: 2px;
          top: 2px;
          width: 16px;
          height: 16px;
          background: #fff;
          border-radius: var(--radius-pill);
          transition: transform var(--dur-fast) var(--ease);
        }
        .ps-finetune-dot.is-on {
          background: var(--blue);
        }
        .ps-finetune-dot.is-on::after {
          transform: translateX(16px);
        }

        .ps-goal-hint {
          font-family: var(--font-body);
          font-size: 0.85rem;
          color: var(--ink-muted);
          margin: 6px 0 18px;
          max-width: 64ch;
        }

        .ps-goal-rows {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .ps-goal-row {
          display: grid;
          grid-template-columns: 32px 1fr 36px;
          align-items: center;
          gap: 14px;
          padding: 2px 0;
        }
        .ps-goal-mult {
          font-family: var(--font-body);
          font-size: 0.88rem;
          color: var(--ink-soft);
          text-align: right;
        }
        .ps-goal-val {
          font-family: var(--font-mono);
          font-variant-numeric: tabular-nums;
          font-size: 0.85rem;
          color: var(--ink-muted);
          text-align: left;
        }

        /* Track + native range, scoped so the global big-thumb style on
           input[type='range'] doesn't apply here. */
        .ps-goal-track {
          position: relative;
          display: block;
          height: 24px;
        }
        /* Rail (gray base). */
        .ps-goal-track::before {
          content: '';
          position: absolute;
          left: 2px;
          right: 2px;
          top: 50%;
          height: 3px;
          background: var(--rule-strong);
          border-radius: 999px;
          transform: translateY(-50%);
          pointer-events: none;
        }
        /* Filled portion from left edge to the thumb — mirrors MUI's
           MuiSlider-track that the reference uses. */
        .ps-goal-fill {
          position: absolute;
          left: 2px;
          top: 50%;
          height: 3px;
          max-width: calc(100% - 4px);
          background: var(--blue-dark);
          border-radius: 999px;
          transform: translateY(-50%);
          pointer-events: none;
        }
        .ps-goal-track input[type='range'] {
          -webkit-appearance: none;
          appearance: none;
          position: relative;
          width: 100%;
          height: 24px;
          background: transparent;
          margin: 0;
          padding: 0;
          cursor: pointer;
          touch-action: none;
        }
        .ps-goal-track input[type='range']:focus {
          outline: none;
        }
        .ps-goal-track input[type='range']::-webkit-slider-runnable-track {
          height: 24px;
          background: transparent;
          border: 0;
          box-shadow: none;
        }
        .ps-goal-track input[type='range']::-moz-range-track {
          height: 24px;
          background: transparent;
          border: 0;
          box-shadow: none;
        }
        .ps-goal-track input[type='range']::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          height: 18px;
          width: 18px;
          background: var(--blue-dark);
          border: 0;
          box-shadow: 0 1px 3px rgba(12, 27, 50, 0.25);
          cursor: pointer;
          border-radius: 50%;
          margin-top: -9px;
          transition: transform 90ms var(--ease);
        }
        .ps-goal-track input[type='range']::-moz-range-thumb {
          height: 18px;
          width: 18px;
          background: var(--blue-dark);
          border: 0;
          box-shadow: 0 1px 3px rgba(12, 27, 50, 0.25);
          cursor: pointer;
          border-radius: 50%;
          transition: transform 90ms var(--ease);
        }
        .ps-goal-track input[type='range']:hover::-webkit-slider-thumb {
          transform: scale(1.1);
        }
        .ps-goal-track input[type='range']:hover::-moz-range-thumb {
          transform: scale(1.1);
        }
        .ps-goal-track input[type='range']:focus-visible::-webkit-slider-thumb {
          box-shadow:
            0 1px 3px rgba(12, 27, 50, 0.25),
            0 0 0 4px var(--blue-lighter);
        }
        .ps-goal-track input[type='range']:focus-visible::-moz-range-thumb {
          box-shadow:
            0 1px 3px rgba(12, 27, 50, 0.25),
            0 0 0 4px var(--blue-lighter);
        }

        @media (max-width: 540px) {
          .ps-goal-row {
            grid-template-columns: 28px 1fr 30px;
            gap: 10px;
          }
          .ps-goal-mult,
          .ps-goal-val {
            font-size: 0.78rem;
          }
        }
      `}</style>
    </div>
  )
}
