import type { ReactNode } from 'react'

interface Props {
  title: ReactNode
  counter?: ReactNode
  bodyTone?: 'paper' | 'paper-dark'
  bodyPadding?: string
  children: ReactNode
  headingLevel?: 2 | 3
  headingId?: string
  ariaLabelledBy?: string
}

export default function Card({
  title,
  counter,
  bodyTone = 'paper-dark',
  bodyPadding,
  children,
  headingLevel = 2,
  headingId,
  ariaLabelledBy,
}: Props) {
  const H = headingLevel === 3 ? 'h3' : 'h2'
  return (
    <section className="ps-card" aria-labelledby={ariaLabelledBy ?? headingId}>
      <div className="ps-card-head">
        <H id={headingId} className="ps-card-name">
          {title}
        </H>
        {counter && <span className="ps-card-counter">{counter}</span>}
      </div>
      <div className={`ps-card-body ps-card-body--${bodyTone}`} style={bodyPadding ? { padding: bodyPadding } : undefined}>
        {children}
      </div>
      <style jsx>{`
        .ps-card {
          background: var(--paper);
          border: 1px solid var(--ink);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .ps-card-head {
          background: var(--ink);
          color: var(--paper);
          padding: 6px 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .ps-card-name {
          font-family: var(--mono);
          font-size: 0.66rem;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          margin: 0;
        }
        .ps-card-counter {
          font-family: var(--mono);
          font-size: 0.6rem;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          opacity: 0.7;
        }
        .ps-card-body--paper { background: var(--paper); padding: 16px; }
        .ps-card-body--paper-dark { background: var(--paper-dark); padding: 16px; }
      `}</style>
    </section>
  )
}
