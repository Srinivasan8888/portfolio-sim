interface Props {
  label: string
  value: string
  emphasize?: boolean
}

export default function KPITile({ label, value, emphasize = false }: Props) {
  return (
    <div className="ps-kpi">
      <span className="label">{label}</span>
      <span className={`ps-kpi-val ${emphasize ? 'is-blue' : ''}`}>{value}</span>
      <style jsx>{`
        .ps-kpi {
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 20px 22px;
          background: var(--surface);
          border-radius: var(--radius-md);
          box-shadow: var(--shadow-sm);
          min-height: 110px;
        }
        .ps-kpi-val {
          font-family: var(--font-display);
          font-variant-numeric: tabular-nums;
          font-weight: 700;
          font-size: clamp(1.6rem, 4vw, 2.1rem);
          line-height: 1;
          letter-spacing: -0.02em;
          color: var(--ink);
        }
        .ps-kpi-val.is-blue {
          color: var(--blue-dark);
        }
      `}</style>
    </div>
  )
}
