import type { ReactNode } from 'react'

interface Props {
  index: number
  eyebrow: string
  title: string
  description?: ReactNode
  children: ReactNode
}

export default function NumberedStep({
  index,
  eyebrow,
  title,
  description,
  children,
}: Props) {
  return (
    <article className="ps-step">
      <div className="ps-step-side">
        <span className="ps-step-num">{String(index).padStart(2, '0')}</span>
        <span className="eyebrow ps-step-eyebrow">{eyebrow}</span>
      </div>
      <div className="ps-step-body">
        <h3 className="ps-step-title">{title}</h3>
        {description && <p className="ps-step-desc">{description}</p>}
        <div className="ps-step-control">{children}</div>
      </div>

      <style jsx>{`
        .ps-step {
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
          padding: 28px 0;
          border-bottom: 1px solid var(--rule);
        }
        .ps-step:last-of-type {
          border-bottom: 0;
        }
        @media (min-width: 880px) {
          .ps-step {
            grid-template-columns: 180px 1fr;
            gap: 40px;
            padding: 36px 0;
          }
        }
        .ps-step-side {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        @media (min-width: 880px) {
          .ps-step-side {
            flex-direction: column;
            align-items: flex-start;
            padding-top: 4px;
          }
        }
        .ps-step-num {
          font-family: var(--font-mono);
          font-variant-numeric: tabular-nums;
          font-size: 0.95rem;
          font-weight: 500;
          color: var(--blue);
          background: var(--blue-faint);
          padding: 6px 14px;
          border-radius: var(--radius-pill);
        }
        .ps-step-eyebrow {
          color: var(--ink-muted);
        }
        @media (min-width: 880px) {
          .ps-step-eyebrow {
            margin-top: 4px;
          }
        }
        .ps-step-title {
          font-family: var(--font-display);
          font-weight: 700;
          font-size: clamp(1.25rem, 2.4vw, 1.5rem);
          letter-spacing: -0.015em;
          color: var(--ink);
          line-height: 1.25;
          margin: 0;
        }
        .ps-step-desc {
          margin-top: 10px;
          font-family: var(--font-body);
          font-size: 0.95rem;
          color: var(--ink-soft);
          line-height: 1.6;
          max-width: 64ch;
        }
        .ps-step-control {
          margin-top: 20px;
        }
      `}</style>
    </article>
  )
}
