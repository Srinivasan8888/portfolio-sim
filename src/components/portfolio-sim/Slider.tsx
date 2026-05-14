'use client'

interface Props {
  value: number
  min: number
  max: number
  step: number
  onChange: (v: number) => void
  format?: (v: number) => string
  ariaLabel: string
  marks?: number[]
}

export default function Slider({
  value,
  min,
  max,
  step,
  onChange,
  format = (v) => `${v}`,
  ariaLabel,
  marks,
}: Props) {
  const pct = ((value - min) / (max - min)) * 100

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
      {marks && (
        <div className="ps-slider-marks">
          {marks.map((m) => (
            <span key={m}>{format(m)}</span>
          ))}
        </div>
      )}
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
        }
        .ps-slider-marks {
          margin-top: 10px;
          display: flex;
          justify-content: space-between;
          font-family: var(--font-mono);
          font-size: 0.72rem;
          color: var(--ink-muted);
        }
      `}</style>
    </div>
  )
}
