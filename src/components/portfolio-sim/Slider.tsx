'use client'

interface Props {
  value: number
  min: number
  max: number
  step: number
  onChange: (v: number) => void
  format?: (v: number) => string
  ariaLabel: string
}

export default function Slider({
  value,
  min,
  max,
  step,
  onChange,
  format = (v) => `${v}`,
  ariaLabel,
}: Props) {
  const pct = ((value - min) / (max - min)) * 100

  // Build every step position so users can see each option on the track.
  const ticks: number[] = []
  for (let v = min; v <= max; v += step) ticks.push(v)

  return (
    <div className="ps-slider">
      <div className="ps-slider-display">
        <span className="ps-slider-current">{format(value)}</span>
        <span className="ps-slider-range">
          {format(min)} – {format(max)}
        </span>
      </div>

      <div className="ps-slider-track">
        <div
          className="ps-slider-fill"
          style={{ width: `${pct}%` }}
          aria-hidden="true"
        />
        <div className="ps-slider-ticks" aria-hidden="true">
          {ticks.map((t) => {
            const tickPct = ((t - min) / (max - min)) * 100
            const active = t === value
            const passed = t < value
            return (
              <span
                key={t}
                className={`ps-slider-tick ${active ? 'is-active' : ''} ${passed ? 'is-passed' : ''}`}
                style={{ left: `${tickPct}%` }}
              />
            )
          })}
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={ariaLabel}
          aria-valuetext={format(value)}
        />
      </div>

      <div className="ps-slider-marks" aria-hidden="true">
        {ticks.map((t) => {
          const tickPct = ((t - min) / (max - min)) * 100
          const active = t === value
          return (
            <button
              key={t}
              type="button"
              onClick={() => onChange(t)}
              className={`ps-slider-mark ${active ? 'is-active' : ''}`}
              style={{ left: `${tickPct}%` }}
              tabIndex={-1}
            >
              {format(t)}
            </button>
          )
        })}
      </div>

      <style jsx>{`
        .ps-slider {
          width: 100%;
        }
        .ps-slider-display {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          margin-bottom: 14px;
        }
        .ps-slider-current {
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 1.5rem;
          color: var(--blue-dark);
          letter-spacing: -0.01em;
        }
        .ps-slider-range {
          font-family: var(--font-body);
          font-size: 0.82rem;
          color: var(--ink-muted);
        }
        .ps-slider-track {
          position: relative;
          height: 28px;
          display: flex;
          align-items: center;
        }
        .ps-slider-fill {
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          height: 6px;
          background: var(--blue);
          border-radius: var(--radius-pill);
          pointer-events: none;
          z-index: 1;
        }
        .ps-slider-ticks {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 2;
        }
        .ps-slider-tick {
          position: absolute;
          top: 50%;
          width: 2px;
          height: 10px;
          margin-left: -1px;
          background: var(--rule-strong);
          transform: translateY(-50%);
          border-radius: 1px;
          transition:
            background var(--dur-fast) var(--ease),
            height var(--dur-fast) var(--ease);
        }
        .ps-slider-tick.is-passed {
          background: rgba(255, 255, 255, 0.75);
        }
        .ps-slider-tick.is-active {
          background: var(--blue-dark);
          height: 14px;
        }
        .ps-slider-marks {
          position: relative;
          height: 24px;
          margin-top: 10px;
        }
        .ps-slider-mark {
          position: absolute;
          top: 0;
          transform: translateX(-50%);
          font-family: var(--font-mono);
          font-variant-numeric: tabular-nums;
          font-size: 0.7rem;
          color: var(--ink-muted);
          background: transparent;
          border: 0;
          padding: 4px 6px;
          cursor: pointer;
          border-radius: var(--radius-sm);
          transition: color var(--dur-fast) var(--ease);
          white-space: nowrap;
        }
        .ps-slider-mark:hover {
          color: var(--ink);
          background: var(--surface);
        }
        .ps-slider-mark.is-active {
          color: var(--blue-dark);
          font-weight: 600;
        }
        @media (max-width: 540px) {
          .ps-slider-mark {
            font-size: 0.65rem;
            padding: 2px 3px;
          }
        }
      `}</style>
    </div>
  )
}
