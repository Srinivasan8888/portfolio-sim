interface Props {
  label: string
  value: string
  emphasize?: boolean
}

export default function KPITile({ label, value, emphasize = false }: Props) {
  return (
    <div className="ps-kpi">
      <div className="label" style={{ color: 'var(--ink-muted)' }}>{label}</div>
      <div className={`ps-kpi-value ${emphasize ? 'is-red' : ''}`}>{value}</div>
      <style jsx>{`
        .ps-kpi {
          border: 1px solid var(--ink);
          background: var(--paper);
          padding: 18px 16px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-height: 120px;
        }
        .ps-kpi-value {
          font-family: var(--serif);
          font-variant-numeric: tabular-nums;
          line-height: 1;
          margin-top: 12px;
          font-size: clamp(2rem, 5vw, 2.6rem);
          color: var(--ink);
        }
        .ps-kpi-value.is-red { color: var(--red); }
      `}</style>
    </div>
  )
}
