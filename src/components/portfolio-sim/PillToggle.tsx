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
  size?: 'sm' | 'md'
}

export default function PillToggle<T extends string | number>({
  value,
  onChange,
  options,
  size = 'md',
}: Props<T>) {
  return (
    <div className={`ps-pill-row ${size === 'sm' ? 'is-sm' : ''}`}>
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
          gap: 6px;
          padding: 6px;
          background: var(--surface-soft);
          border-radius: var(--radius-pill);
        }
        .ps-pill {
          font-family: var(--font-display);
          font-weight: 600;
          font-size: 0.9rem;
          letter-spacing: -0.005em;
          padding: 10px 18px;
          border: 0;
          background: transparent;
          color: var(--ink-soft);
          cursor: pointer;
          border-radius: var(--radius-pill);
          min-height: 44px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition:
            background var(--dur-fast) var(--ease),
            color var(--dur-fast) var(--ease);
        }
        .ps-pill:hover {
          color: var(--ink);
          background: var(--surface);
        }
        .ps-pill.is-active {
          background: var(--blue);
          color: #fff;
        }
        .ps-pill.is-active:hover {
          background: var(--blue-dark);
          color: #fff;
        }
        .ps-pill-row.is-sm .ps-pill {
          padding: 8px 14px;
          font-size: 0.82rem;
          min-height: 40px;
        }
      `}</style>
    </div>
  )
}
