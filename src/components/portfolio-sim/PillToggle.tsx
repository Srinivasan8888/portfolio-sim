'use client'

import type { ReactNode } from 'react'

interface Option<T extends string | number> {
  value: T
  label: ReactNode
}

interface Props<T extends string | number> {
  value: T
  onChange: (v: T) => void
  options: Option<T>[]
}

export default function PillToggle<T extends string | number>({
  value,
  onChange,
  options,
}: Props<T>) {
  return (
    <div className="ps-pill-row">
      {options.map((opt) => {
        const active = opt.value === value
        return (
          <button
            key={String(opt.value)}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`ps-pill ${active ? 'is-active' : ''}`}
            aria-pressed={active}
          >
            {opt.label}
          </button>
        )
      })}
      <style jsx>{`
        .ps-pill-row {
          display: inline-flex;
          flex-wrap: wrap;
          margin: -1px 0 0 -1px;
        }
        .ps-pill {
          font-family: var(--mono);
          font-size: var(--fs-btn);
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          padding: 8px 14px;
          margin: -1px 0 0 -1px;
          min-height: 44px;
          background: var(--paper);
          color: var(--ink-muted);
          border: 1px solid var(--rule);
          cursor: pointer;
          transition: background var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out);
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .ps-pill:hover {
          color: var(--ink);
          border-color: var(--ink);
        }
        .ps-pill.is-active {
          background: var(--ink);
          color: var(--paper);
          border-color: var(--ink);
          z-index: 1;
          position: relative;
        }
      `}</style>
    </div>
  )
}
