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
  return (
    <div className="ps-slider">
      <div className="ps-slider-row">
        <span className="label">{format(min)}</span>
        <span className="ps-slider-value">{format(value)}</span>
        <span className="label">{format(max)}</span>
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
      <style jsx>{`
        .ps-slider { width: 100%; }
        .ps-slider-row {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          margin-bottom: 10px;
        }
        .ps-slider-value {
          font-family: var(--mono);
          font-variant-numeric: tabular-nums;
          font-size: var(--fs-result);
          color: var(--red);
          letter-spacing: 0.18em;
          text-transform: uppercase;
          font-weight: 600;
        }
        input[type="range"] {
          -webkit-appearance: none;
          appearance: none;
          background: transparent;
          width: 100%;
        }
        input[type="range"]:focus { outline: none; }
        input[type="range"]::-webkit-slider-runnable-track {
          height: 6px;
          background: var(--paper-dark);
          border: 1px solid var(--rule);
        }
        input[type="range"]::-moz-range-track {
          height: 6px;
          background: var(--paper-dark);
          border: 1px solid var(--rule);
        }
        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          height: 18px;
          width: 18px;
          background: var(--red);
          border: 1px solid var(--ink);
          cursor: pointer;
          margin-top: -7px;
          border-radius: 0;
        }
        input[type="range"]::-moz-range-thumb {
          height: 18px;
          width: 18px;
          background: var(--red);
          border: 1px solid var(--ink);
          cursor: pointer;
          border-radius: 0;
        }
      `}</style>
    </div>
  )
}
