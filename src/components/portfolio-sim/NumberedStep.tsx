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
    <section className="ps-step">
      <div className="ps-step-gutter">§{String(index).padStart(2, '0')} / 06</div>
      <div className="ps-step-text">
        <div className="label" style={{ color: 'var(--ink)', marginBottom: 8 }}>
          {eyebrow}
        </div>
        <h3 className="ps-step-title">{title}</h3>
        {description && <p className="ps-step-desc">{description}</p>}
      </div>
      <div className="ps-step-control">{children}</div>
      <style jsx>{`
        .ps-step {
          display: grid;
          grid-template-columns: 1fr;
          gap: 12px 32px;
          padding: 28px 0;
          border-top: 1px solid var(--rule);
        }
        @media (min-width: 960px) {
          .ps-step {
            grid-template-columns: 72px 1fr minmax(280px, 460px);
            gap: 12px 40px;
          }
        }
        .ps-step-gutter {
          font-family: var(--mono);
          font-variant-numeric: tabular-nums;
          font-size: var(--fs-tag);
          text-transform: uppercase;
          letter-spacing: 0.18em;
          color: var(--red);
          font-weight: 500;
        }
        .ps-step-title {
          font-family: var(--serif);
          font-size: var(--fs-section);
          font-weight: 700;
          color: var(--ink);
          line-height: 1.2;
          margin: 0;
        }
        @media (min-width: 960px) {
          .ps-step-title { font-size: var(--fs-hero); }
        }
        .ps-step-desc {
          font-family: var(--body);
          font-size: var(--fs-meta);
          color: var(--ink-light);
          line-height: 1.6;
          max-width: 60ch;
          margin-top: 10px;
        }
        .ps-step-control {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
      `}</style>
    </section>
  )
}
