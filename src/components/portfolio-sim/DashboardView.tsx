'use client'

import { useState } from 'react'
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
import Card from './Card'
import ProbabilityStrip from './ProbabilityStrip'
import Chart from './Chart'

interface Props {
  inputs: SimulationInputs
  setInputs: (next: SimulationInputs | ((s: SimulationInputs) => SimulationInputs)) => void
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
  const [sidebarOpen, setSidebarOpen] = useState(true)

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
          : `Simulation settled. Optimal portfolio size ${output.optimalSize} investments. Median return ${fmt(output.optimal.median)}.`}
      </p>

      {/* Section masthead */}
      <div className="ps-dash-head">
        <div>
          <div className="counter">Simulator Desk</div>
          <h1 className="ps-dash-title">The Optimal Portfolio</h1>
        </div>
        <div className="counter ps-dash-state">
          {computing ? '▣ Simulating · 80,000 runs' : '✓ Settled · live'}
        </div>
      </div>

      <div className="ps-dash-grid">
        {/* Controls sidebar */}
        <aside
          id="controls-panel"
          aria-label="Simulation controls"
          className={`ps-sidebar ${sidebarOpen ? 'is-open' : ''}`}
        >
          <div className="ps-sidebar-card">
            <div className="ps-sidebar-head">
              <span className="ps-sidebar-name">Controls</span>
              <span className="ps-sidebar-state" aria-hidden="true">
                {computing ? '● live' : '○ ready'}
              </span>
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
                />
              </Block>

              <Block label="Max ROI / deal">
                <PillToggle
                  value={inputs.roiUpperBound}
                  onChange={
                    set<'roiUpperBound'>('roiUpperBound') as (
                      v: ROIUpperBound,
                    ) => void
                  }
                  options={ROI_OPTIONS}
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
          </div>
        </aside>

        {/* Results */}
        <section aria-label="Simulation results" className="ps-results">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="btn btn--ghost ps-sidebar-toggle"
            aria-expanded={sidebarOpen}
            aria-controls="controls-panel"
          >
            {sidebarOpen ? 'Hide controls' : 'Show controls'}
          </button>

          {/* Headline */}
          <Card
            title="The Headline"
            counter={`${output.results.length * 5000} sims`}
            headingId="lede-heading"
            bodyTone="paper-dark"
            bodyPadding="32px 28px"
          >
            <div className="ps-lede-grid">
              <div>
                <div className="label" style={{ color: 'var(--ink-muted)' }}>
                  Optimal portfolio size
                </div>
                <div className="ps-lede-num">{output.optimalSize}</div>
                <div className="counter ps-lede-cap">
                  Initial investments, weighted by your goal
                </div>
              </div>
              <div className="ps-lede-kpis">
                <KPI label="Median" value={fmt(output.optimal.median)} red />
                <KPI label="Maximum" value={fmt(output.optimal.max)} />
                <KPI label="Minimum" value={fmt(output.optimal.min)} />
              </div>
            </div>
            <div
              className="rule--bold"
              style={{ marginTop: 28, marginBottom: 16 }}
            />
            <p className="ps-lede-blurb">
              Based on{' '}
              <span style={{ fontFamily: 'var(--mono)' }}>
                {output.results.length * 5000}
              </span>{' '}
              simulated portfolios (5,000 Monte-Carlo runs per candidate size),
              the configuration on the left puts the optimum at{' '}
              <strong
                style={{
                  color: 'var(--red)',
                  fontFamily: 'var(--mono)',
                }}
              >
                {output.optimalSize}
              </strong>{' '}
              initial investments.
            </p>
          </Card>

          <ProbabilityStrip probabilities={output.optimal.probabilities} />

          <Chart results={output.results} optimalSize={output.optimalSize} />

          {/* All sizes table */}
          <Card
            title="All Sizes Considered"
            counter={`${output.results.length} candidates`}
            headingId="all-sizes-heading"
            bodyTone="paper"
            bodyPadding="0"
          >
            <div className="ps-table-wrap">
              <table className="ps-table">
                <caption className="sr-only">
                  Portfolio size sensitivity. Each row shows distribution
                  statistics from 5,000 simulations.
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
                    const optimal = r.portfolioSize === output.optimalSize
                    return (
                      <tr
                        key={r.portfolioSize}
                        className={optimal ? 'is-optimal' : ''}
                      >
                        <th scope="row">
                          {r.portfolioSize}
                          {optimal && (
                            <span className="tag tag--accent" style={{ marginLeft: 8 }}>
                              opt
                            </span>
                          )}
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
          </Card>

          <div className="ps-dash-disclaimer">
            Informational only · Historical buckets, not a forecast · Calibrate inputs to your thesis
          </div>
        </section>
      </div>

      <style jsx>{`
        .ps-dash { padding: 24px 0 16px; }
        .ps-dash-head {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          border-bottom: 2px solid var(--ink);
          padding-bottom: 16px;
        }
        .ps-dash-title {
          font-family: var(--serif);
          font-size: var(--fs-section);
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          line-height: 1;
          margin: 8px 0 0;
        }
        @media (min-width: 960px) {
          .ps-dash-title { font-size: var(--fs-hero); }
        }
        .ps-dash-state {
          margin-left: auto;
        }

        .ps-dash-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 24px;
          padding-top: 24px;
        }
        @media (min-width: 1024px) {
          .ps-dash-grid {
            grid-template-columns: 280px 1fr;
            gap: 28px;
          }
        }

        .ps-sidebar {
          display: none;
        }
        .ps-sidebar.is-open { display: block; }
        @media (min-width: 1024px) {
          .ps-sidebar { display: block !important; }
        }
        .ps-sidebar-card {
          background: var(--paper);
          border: 1px solid var(--ink);
        }
        @media (min-width: 1024px) {
          .ps-sidebar-card { position: sticky; top: 80px; }
        }
        .ps-sidebar-head {
          background: var(--ink);
          color: var(--paper);
          padding: 6px 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .ps-sidebar-name {
          font-family: var(--mono);
          font-size: 0.66rem;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
        }
        .ps-sidebar-state {
          font-family: var(--mono);
          font-size: 0.6rem;
          letter-spacing: 0.18em;
          opacity: 0.7;
          text-transform: uppercase;
        }
        .ps-sidebar-body {
          background: var(--paper-alt);
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .ps-sidebar-toggle {
          margin-bottom: 16px;
        }
        @media (min-width: 1024px) {
          .ps-sidebar-toggle { display: none; }
        }

        .ps-results {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .ps-lede-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 24px;
          align-items: baseline;
        }
        @media (min-width: 720px) {
          .ps-lede-grid {
            grid-template-columns: 1fr 1.5fr;
            gap: 28px;
          }
        }
        .ps-lede-num {
          font-family: var(--serif);
          font-variant-numeric: tabular-nums;
          color: var(--red);
          line-height: 1;
          font-size: clamp(4.5rem, 12vw, 7.5rem);
          margin-top: 10px;
        }
        .ps-lede-cap {
          margin-top: 14px;
        }
        .ps-lede-kpis {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1px;
          margin-left: -1px;
        }
        .ps-lede-blurb {
          font-family: var(--body);
          font-size: var(--fs-meta);
          color: var(--ink-light);
          line-height: 1.55;
          max-width: 72ch;
        }

        .ps-table-wrap {
          overflow-x: auto;
          padding: 16px;
        }
        .ps-table {
          width: 100%;
          min-width: 640px;
          border-collapse: collapse;
        }
        .ps-table thead tr { border-bottom: 2px solid var(--ink); }
        .ps-table th {
          font-family: var(--mono);
          font-size: var(--fs-tag);
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: var(--ink);
          font-weight: 500;
          text-align: left;
          padding: 8px 16px 8px 0;
        }
        .ps-table th[scope='row'] {
          font-family: var(--mono);
          font-variant-numeric: tabular-nums;
          font-size: var(--fs-result);
          font-weight: 400;
        }
        .ps-table td {
          font-family: var(--mono);
          font-variant-numeric: tabular-nums;
          font-size: var(--fs-meta);
          color: var(--ink-light);
          padding: 8px 16px 8px 0;
        }
        .ps-table tbody tr { border-bottom: 1px solid var(--rule); }
        .ps-table tr.is-optimal {
          background: var(--paper-dark);
          color: var(--red);
        }
        .ps-table tr.is-optimal th,
        .ps-table tr.is-optimal td {
          color: var(--red);
          font-weight: 600;
        }

        .ps-dash-disclaimer {
          font-family: var(--mono);
          font-size: var(--fs-tiny);
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--ink-muted);
          text-align: center;
          padding: 14px 0;
          border-top: 1px solid var(--rule);
          border-bottom: 1px solid var(--rule);
        }

        .counter {
          font-family: var(--mono);
          font-size: var(--fs-tag);
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--ink-muted);
        }
      `}</style>
    </div>
  )
}

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div
        className="label"
        style={{
          color: 'var(--ink)',
          fontWeight: 500,
          marginBottom: 8,
        }}
      >
        {label}
      </div>
      {children}
    </div>
  )
}

function KPI({
  label,
  value,
  red,
}: {
  label: string
  value: string
  red?: boolean
}) {
  return (
    <div className="ps-kpi">
      <div className="label">{label}</div>
      <div className={`ps-kpi-val ${red ? 'is-red' : ''}`}>{value}</div>
      <style jsx>{`
        .ps-kpi {
          border: 1px solid var(--ink);
          background: var(--paper);
          padding: 14px 14px;
          margin-left: -1px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-height: 110px;
        }
        .ps-kpi-val {
          font-family: var(--serif);
          font-variant-numeric: tabular-nums;
          font-size: clamp(1.8rem, 4vw, 2.4rem);
          line-height: 1;
          margin-top: 10px;
          color: var(--ink);
        }
        .ps-kpi-val.is-red { color: var(--red); }
      `}</style>
    </div>
  )
}
