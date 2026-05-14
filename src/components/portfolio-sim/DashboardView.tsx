'use client'

import { useState } from 'react'
import { SIMS_PER_SIZE } from '@/lib/portfolio-sim/simulation'
import type {
  DecisionQuality,
  FollowOnPolicy,
  ROIUpperBound,
  SimulationInputs,
  SimulationOutput,
  TicketSize,
} from '@/lib/portfolio-sim/types'
import PillToggle from './PillToggle'
import Slider from './Slider'
import GoalWeights from './GoalWeights'
import ProbabilityStrip from './ProbabilityStrip'
import Chart from './Chart'

interface Props {
  inputs: SimulationInputs
  setInputs: (
    next: SimulationInputs | ((s: SimulationInputs) => SimulationInputs),
  ) => void
  fineTuning: boolean
  toggleFineTuning: () => void
  output: SimulationOutput
  computing: boolean
}

const ROI_OPTIONS: { value: ROIUpperBound; label: string }[] = [
  { value: 50, label: '50x' },
  { value: 100, label: '100x' },
  { value: 200, label: '200x' },
  { value: 300, label: '300x' },
  { value: 400, label: '400x' },
  { value: 500, label: '500x' },
  { value: 1000, label: '1000x' },
  { value: 'unlimited', label: '∞' },
]

function fmt(v: number) {
  if (!isFinite(v)) return '∞'
  if (v >= 100) return `${v.toFixed(0)}x`
  if (v >= 10) return `${v.toFixed(1)}x`
  return `${v.toFixed(2)}x`
}

export default function DashboardView({
  inputs,
  setInputs,
  fineTuning,
  toggleFineTuning,
  output,
  computing,
}: Props) {
  const [drawerOpen, setDrawerOpen] = useState(false)

  const set =
    <K extends keyof SimulationInputs>(k: K) =>
    (v: SimulationInputs[K]) =>
      setInputs((s) => ({ ...s, [k]: v }))

  const setGoal = (i: number, v: number) =>
    setInputs((s) => {
      const goalWeights = s.goalWeights.slice()
      goalWeights[i] = v
      return { ...s, goalWeights }
    })

  return (
    <div className="page ps-dash" id="main-content" tabIndex={-1}>
      <p role="status" aria-live="polite" className="sr-only">
        {computing
          ? 'Recalculating simulation.'
          : `Optimal portfolio size ${output.optimalSize} investments, median return ${fmt(output.optimal.median)}.`}
      </p>

      <div className="ps-dash-grid">
        {/* Sidebar controls (desktop), drawer (mobile) */}
        <aside
          className={`ps-sidebar ${drawerOpen ? 'is-open' : ''}`}
          aria-label="Simulation controls"
        >
          <div className="ps-sidebar-head">
            <span className="ps-sidebar-title">Settings</span>
            <button
              type="button"
              className="ps-sidebar-close"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close settings"
            >
              ×
            </button>
          </div>
          <div className="ps-sidebar-body">
            <Block label="Decision quality">
              <PillToggle
                value={inputs.decisionQuality}
                onChange={
                  set<'decisionQuality'>('decisionQuality') as (
                    v: DecisionQuality,
                  ) => void
                }
                options={[
                  { value: 'average', label: 'Avg' },
                  { value: 'above_average', label: 'Above' },
                ]}
                size="sm"
              />
            </Block>

            <Block label="Max ROI per deal">
              <PillToggle
                value={inputs.roiUpperBound}
                onChange={
                  set<'roiUpperBound'>('roiUpperBound') as (
                    v: ROIUpperBound,
                  ) => void
                }
                options={ROI_OPTIONS}
                size="sm"
              />
            </Block>

            <Block label="Ticket sizing">
              <PillToggle
                value={inputs.ticketSize}
                onChange={
                  set<'ticketSize'>('ticketSize') as (v: TicketSize) => void
                }
                options={[
                  { value: 'uniform', label: 'Uniform' },
                  { value: 'passive', label: 'Passive' },
                  { value: 'active', label: 'Active' },
                ]}
                size="sm"
              />
            </Block>

            <Block label="Follow-on reserve">
              <Slider
                value={inputs.followOnReservePct}
                min={0}
                max={90}
                step={10}
                onChange={set('followOnReservePct')}
                format={(v) => `${v}%`}
                ariaLabel="Follow-on reserve percentage"
              />
            </Block>

            <Block label="Follow-on policy">
              <PillToggle
                value={inputs.followOnPolicy}
                onChange={
                  set<'followOnPolicy'>('followOnPolicy') as (
                    v: FollowOnPolicy,
                  ) => void
                }
                options={[
                  { value: 'all', label: 'All' },
                  { value: 'selected', label: 'Selected' },
                ]}
                size="sm"
              />
            </Block>

            <Block label="Goal weighting">
              <GoalWeights
                weights={inputs.goalWeights}
                fineTuning={fineTuning}
                setWeight={setGoal}
                toggleFineTuning={toggleFineTuning}
              />
            </Block>
          </div>
        </aside>

        {drawerOpen && (
          <button
            type="button"
            className="ps-drawer-scrim"
            aria-label="Close settings"
            onClick={() => setDrawerOpen(false)}
          />
        )}

        {/* Results */}
        <section className="ps-results" aria-label="Simulation results">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="btn ps-open-drawer"
            aria-expanded={drawerOpen}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 6h16M4 12h16M4 18h16"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            Open settings
          </button>

          {/* Headline */}
          <div className="ps-lede card card--feature">
            <div className="ps-lede-row">
              <div>
                <span className="eyebrow">Optimal portfolio size</span>
                <div className="ps-lede-num-row">
                  <span className="ps-lede-equal">=</span>
                  <span className="ps-lede-num">{output.optimalSize}</span>
                </div>
                <p className="ps-lede-blurb">
                  From{' '}
                  <span className="num">
                    {SIMS_PER_SIZE.toLocaleString()}
                  </span>{' '}
                  simulated portfolios at this size, the distribution looks like:
                </p>
              </div>
              <div className="ps-lede-state" aria-hidden="true">
                {computing ? '● live' : '✓ settled'}
              </div>
            </div>

            <div className="ps-lede-kpis">
              <KPI label="Median return" value={fmt(output.optimal.median)} blue />
              <KPI label="Maximum return" value={fmt(output.optimal.max)} />
              <KPI label="Minimum return" value={fmt(output.optimal.min)} />
            </div>
          </div>

          {/* Probability strip */}
          <div className="card">
            <ProbabilityStrip probabilities={output.optimal.probabilities} />
          </div>

          {/* Chart */}
          <div className="card">
            <Chart results={output.results} optimalSize={output.optimalSize} />
          </div>

          {/* All sizes table */}
          <div className="card">
            <header className="ps-table-head">
              <h2 className="ps-table-title">All sizes considered</h2>
              <span className="ps-table-sub">
                {output.results.length} candidates, ranked by goal score
              </span>
            </header>
            <div className="ps-table-wrap">
              <table className="ps-table">
                <caption className="sr-only">
                  Portfolio size sensitivity. Each row shows distribution
                  statistics from the simulations.
                </caption>
                <thead>
                  <tr>
                    {[
                      'Size',
                      'Median',
                      'Mean',
                      'Max',
                      'Min',
                      'P(≥3x)',
                      'P(≥5x)',
                      'Score',
                    ].map((h) => (
                      <th key={h} scope="col">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {output.results.map((r) => {
                    const isOpt = r.portfolioSize === output.optimalSize
                    return (
                      <tr key={r.portfolioSize} className={isOpt ? 'is-opt' : ''}>
                        <th scope="row">
                          {r.portfolioSize}
                          {isOpt && <span className="ps-opt-tag">opt</span>}
                        </th>
                        <td>{fmt(r.median)}</td>
                        <td>{fmt(r.mean)}</td>
                        <td>{fmt(r.max)}</td>
                        <td>{fmt(r.min)}</td>
                        <td>{(r.probabilities[2] * 100).toFixed(1)}%</td>
                        <td>{(r.probabilities[4] * 100).toFixed(1)}%</td>
                        <td>{(r.score * 100).toFixed(1)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      <style jsx>{`
        .ps-dash {
          padding: 24px 0;
        }
        .ps-dash-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 24px;
        }
        @media (min-width: 1024px) {
          .ps-dash-grid {
            grid-template-columns: 320px 1fr;
            gap: 32px;
          }
        }

        /* Sidebar — desktop sticky, mobile drawer */
        .ps-sidebar {
          position: fixed;
          top: 0;
          bottom: 0;
          left: 0;
          width: min(360px, 92vw);
          background: var(--surface);
          z-index: 60;
          transform: translateX(-100%);
          transition: transform 280ms var(--ease);
          overflow-y: auto;
          box-shadow: var(--shadow-lg);
        }
        .ps-sidebar.is-open {
          transform: translateX(0);
        }
        @media (min-width: 1024px) {
          .ps-sidebar {
            position: sticky;
            top: 80px;
            left: auto;
            transform: none;
            box-shadow: var(--shadow-sm);
            border-radius: var(--radius-lg);
            max-height: calc(100vh - 100px);
          }
        }
        .ps-sidebar-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 24px;
          border-bottom: 1px solid var(--rule);
        }
        .ps-sidebar-title {
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 1.05rem;
        }
        .ps-sidebar-close {
          width: 36px;
          height: 36px;
          background: transparent;
          border: 0;
          border-radius: var(--radius-pill);
          font-size: 1.3rem;
          color: var(--ink-muted);
          cursor: pointer;
        }
        .ps-sidebar-close:hover {
          background: var(--surface-soft);
          color: var(--ink);
        }
        @media (min-width: 1024px) {
          .ps-sidebar-close {
            display: none;
          }
        }
        .ps-sidebar-body {
          padding: 20px 24px 32px;
          display: flex;
          flex-direction: column;
          gap: 28px;
        }

        .ps-drawer-scrim {
          position: fixed;
          inset: 0;
          background: rgba(12, 27, 50, 0.4);
          z-index: 59;
          border: 0;
          padding: 0;
          cursor: pointer;
        }
        @media (min-width: 1024px) {
          .ps-drawer-scrim {
            display: none;
          }
        }

        .ps-open-drawer {
          align-self: flex-start;
        }
        @media (min-width: 1024px) {
          .ps-open-drawer {
            display: none;
          }
        }

        .ps-results {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        /* Lede card */
        .ps-lede {
          padding: 36px;
        }
        .ps-lede-row {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
        }
        .ps-lede-num-row {
          display: flex;
          align-items: baseline;
          gap: 16px;
          margin-top: 12px;
        }
        .ps-lede-equal {
          font-family: var(--font-display);
          font-weight: 600;
          font-size: clamp(2.5rem, 6vw, 4rem);
          color: var(--ink-muted);
          line-height: 1;
        }
        .ps-lede-num {
          font-family: var(--font-display);
          font-variant-numeric: tabular-nums;
          font-weight: 800;
          font-size: clamp(4.5rem, 13vw, 7.5rem);
          line-height: 1;
          letter-spacing: -0.04em;
          color: var(--blue-dark);
        }
        .ps-lede-blurb {
          margin-top: 18px;
          font-family: var(--font-body);
          font-size: 0.98rem;
          color: var(--ink-soft);
          line-height: 1.6;
          max-width: 64ch;
        }
        .ps-lede-state {
          font-family: var(--font-mono);
          font-size: 0.78rem;
          color: var(--ink-muted);
          padding: 6px 12px;
          background: var(--surface);
          border-radius: var(--radius-pill);
          letter-spacing: 0.04em;
        }
        .ps-lede-kpis {
          margin-top: 32px;
          display: grid;
          grid-template-columns: 1fr;
          gap: 12px;
        }
        @media (min-width: 640px) {
          .ps-lede-kpis {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        /* Table */
        .ps-table-head {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 16px;
        }
        .ps-table-title {
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 1.05rem;
          letter-spacing: -0.01em;
          color: var(--ink);
        }
        .ps-table-sub {
          font-family: var(--font-body);
          font-size: 0.85rem;
          color: var(--ink-muted);
        }
        .ps-table-wrap {
          overflow-x: auto;
          margin: 0 -4px;
        }
        .ps-table {
          width: 100%;
          min-width: 640px;
          border-collapse: collapse;
        }
        .ps-table th {
          font-family: var(--font-body);
          font-weight: 600;
          font-size: 0.78rem;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--ink-muted);
          text-align: left;
          padding: 12px 18px 12px 0;
          border-bottom: 1px solid var(--rule);
        }
        .ps-table td {
          font-family: var(--font-mono);
          font-variant-numeric: tabular-nums;
          font-size: 0.92rem;
          color: var(--ink-soft);
          padding: 12px 18px 12px 0;
          border-bottom: 1px solid var(--rule);
        }
        .ps-table th[scope='row'] {
          font-family: var(--font-mono);
          font-size: 0.95rem;
          font-weight: 500;
          color: var(--ink);
          text-transform: none;
          letter-spacing: 0;
        }
        .ps-table tr.is-opt th,
        .ps-table tr.is-opt td {
          color: var(--blue-dark);
          font-weight: 600;
        }
        .ps-table tr.is-opt th[scope='row'] {
          color: var(--blue-dark);
        }
        .ps-opt-tag {
          display: inline-block;
          margin-left: 10px;
          padding: 2px 10px;
          background: var(--blue-dark);
          color: #fff;
          font-family: var(--font-body);
          font-size: 0.7rem;
          font-weight: 600;
          letter-spacing: 0.04em;
          border-radius: var(--radius-pill);
          text-transform: uppercase;
        }
      `}</style>
    </div>
  )
}

function Block({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="ps-block">
      <span className="label">{label}</span>
      {children}
      <style jsx>{`
        .ps-block {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
      `}</style>
    </div>
  )
}

function KPI({
  label,
  value,
  blue,
}: {
  label: string
  value: string
  blue?: boolean
}) {
  return (
    <div className="ps-dkpi">
      <span className="label">{label}</span>
      <span className={`ps-dkpi-val ${blue ? 'is-blue' : ''}`}>{value}</span>
      <style jsx>{`
        .ps-dkpi {
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding: 20px;
          background: var(--surface);
          border-radius: var(--radius-md);
        }
        .ps-dkpi-val {
          font-family: var(--font-display);
          font-variant-numeric: tabular-nums;
          font-weight: 700;
          font-size: clamp(1.6rem, 4vw, 2rem);
          line-height: 1;
          letter-spacing: -0.02em;
          color: var(--ink);
        }
        .ps-dkpi-val.is-blue {
          color: var(--blue-dark);
        }
      `}</style>
    </div>
  )
}
