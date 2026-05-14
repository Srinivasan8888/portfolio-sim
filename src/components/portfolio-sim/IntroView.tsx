'use client'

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
import NumberedStep from './NumberedStep'

interface Props {
  inputs: SimulationInputs
  setInputs: (
    next: SimulationInputs | ((s: SimulationInputs) => SimulationInputs),
  ) => void
  fineTuning: boolean
  toggleFineTuning: () => void
  preview: SimulationOutput
  onOpenSimulator: () => void
}

const ROI_OPTIONS: { value: ROIUpperBound; label: string }[] = [
  { value: 50, label: '50x' },
  { value: 100, label: '100x' },
  { value: 200, label: '200x' },
  { value: 300, label: '300x' },
  { value: 400, label: '400x' },
  { value: 500, label: '500x' },
  { value: 1000, label: '1000x' },
  { value: 'unlimited', label: 'Unlimited' },
]

function fmt(v: number) {
  if (!isFinite(v)) return '∞'
  if (v >= 100) return `${v.toFixed(0)}x`
  if (v >= 10) return `${v.toFixed(1)}x`
  return `${v.toFixed(2)}x`
}

export default function IntroView({
  inputs,
  setInputs,
  fineTuning,
  toggleFineTuning,
  preview,
  onOpenSimulator,
}: Props) {
  const set =
    <K extends keyof SimulationInputs>(k: K) =>
    (v: SimulationInputs[K]) =>
      setInputs((s) => ({ ...s, [k]: v }))

  const setGoalWeights = (next: number[]) =>
    setInputs((s) => ({ ...s, goalWeights: next }))

  return (
    <div className="page ps-intro" id="main-content" tabIndex={-1}>
      {/* Hero */}
      <section className="ps-hero">
        <div className="ps-hero-copy">
          <span className="eyebrow">Portfolio construction</span>
          <h1 className="ps-hero-title">
            How many bets should an early-stage fund hold?
          </h1>
          <p className="ps-hero-body">
            Configure the six factors below. We scan 290 candidate portfolio
            sizes, then run 2,000,000 Monte-Carlo portfolios at the chosen
            optimum to surface the count that best fits the outcome you
            described.
          </p>
          <div className="ps-hero-actions">
            <button
              type="button"
              onClick={onOpenSimulator}
              className="btn btn--primary btn--lg"
            >
              Go to the simulator
            </button>
            <a href="#configure" className="btn">
              Walk the six steps
            </a>
          </div>
        </div>

        <aside className="ps-hero-preview" aria-labelledby="preview-title">
          <div className="ps-preview-head">
            <span id="preview-title" className="eyebrow">
              Live preview
            </span>
            <span className="ps-preview-sub">
              Updates as you tune the steps
            </span>
          </div>
          <div className="ps-preview-num-row">
            <span className="ps-preview-num">{preview.optimalSize}</span>
            <span className="ps-preview-suffix">
              <span>optimal</span>
              <span>portfolio size</span>
            </span>
          </div>
          <div className="ps-preview-kpis">
            <KPI label="Median" value={fmt(preview.optimal.median)} blue />
            <KPI label="Maximum" value={fmt(preview.optimal.max)} />
            <KPI label="Minimum" value={fmt(preview.optimal.min)} />
          </div>
        </aside>
      </section>

      {/* Six factors */}
      <section
        className="ps-config"
        id="configure"
        aria-labelledby="factors-heading"
      >
        <header className="ps-config-head">
          <span className="eyebrow">The six factors</span>
          <h2 id="factors-heading" className="ps-config-title">
            Set your strategy
          </h2>
          <p className="ps-config-sub">
            Each step changes the underlying distribution or capital allocation
            rule. Tune any of them, then open the simulator.
          </p>
        </header>

        <div className="ps-steps">
          <NumberedStep
            index={1}
            eyebrow="Decision quality"
            title="How do you expect to perform with respect to other funds?"
            description={
              inputs.decisionQuality === 'average'
                ? 'Historical data on early-stage fund returns follows a power-law distribution. For an average fund the empirical buckets break down as 67.1% of investments yielding 0 to 1x, 26.9% yielding 1 to 5x, 3.1% yielding 5 to 10x, 1.5% yielding 10 to 20x, 0.83% yielding 20 to 50x, and 0.57% yielding over 50x.'
                : 'An above-average fund is assumed to land more capital in the upper tail. The buckets shift to 59.1% of investments yielding 0 to 1x, 30.4% yielding 1 to 5x, 4.65% yielding 5 to 10x, 2.6% yielding 10 to 20x, 1.75% yielding 20 to 50x, and 1.5% yielding over 50x.'
            }
          >
            <PillToggle
              value={inputs.decisionQuality}
              onChange={
                set<'decisionQuality'>('decisionQuality') as (
                  v: DecisionQuality,
                ) => void
              }
              options={[
                { value: 'average', label: 'Average' },
                { value: 'above_average', label: 'Above average' },
              ]}
            />
          </NumberedStep>

          <NumberedStep
            index={2}
            eyebrow="Upper bound on ROI"
            title="What is the maximum ROI you expect from a single investment?"
            description="A pure power-law distribution permits arbitrarily large returns with non-zero probability, which inflates expected-value calculations beyond any single-investment outcome a fund can realistically capture over its lifespan. Setting a cap on the maximum ROI brings the simulation closer to the outcomes your thesis actually targets."
          >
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
          </NumberedStep>

          <NumberedStep
            index={3}
            eyebrow="Ticket size"
            title="What is your ticket sizing policy?"
            description={
              inputs.ticketSize === 'uniform'
                ? 'Uniform allocates the same amount of capital to every initial investment, ignoring round dynamics and conviction.'
                : inputs.ticketSize === 'passive'
                  ? 'Passive (variable) lets the dynamics of each round dictate the cheque. Cheque sizes therefore vary across investments. We assume a maximum-to-minimum ratio of 10, meaning the largest cheque will be at most ten times the smallest.'
                  : 'Active (variable) sizes each cheque in proportion to the expected return of the deal, expressing higher conviction with more capital. We assume the same maximum-to-minimum ratio of 10 between the largest and smallest cheques.'
            }
          >
            <PillToggle
              value={inputs.ticketSize}
              onChange={
                set<'ticketSize'>('ticketSize') as (v: TicketSize) => void
              }
              options={[
                { value: 'uniform', label: 'Uniform' },
                { value: 'passive', label: 'Passive (variable)' },
                { value: 'active', label: 'Active (variable)' },
              ]}
            />
          </NumberedStep>

          <NumberedStep
            index={4}
            eyebrow="Follow-on reserve"
            title="What fraction of the fund do you reserve for follow-on investments?"
            description="The reserve sits idle until follow-on rounds. We assume each follow-on round is 3x the size of the previous one, which is the implied cheque size required to maintain pro-rata ownership. Reserve capital is split across the follow-on candidates in proportion to each company's initial cheque size."
          >
            <Slider
              value={inputs.followOnReservePct}
              min={0}
              max={90}
              step={10}
              onChange={set('followOnReservePct')}
              format={(v) => `${v}%`}
              ariaLabel="Follow-on reserve percentage"
            />
          </NumberedStep>

          <NumberedStep
            index={5}
            eyebrow="Follow-on policy"
            title="What is your follow-on policy?"
            description={
              inputs.followOnPolicy === 'all'
                ? 'All: every initial investment receives follow-on capital, regardless of how the company is tracking.'
                : 'Selected: prioritise investments more likely to yield more than 1x. We assume you skip follow-on on 30% of the initial investments that will yield less than 1x, and on 10% of those that will yield more than 1x.'
            }
          >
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
          </NumberedStep>

          <NumberedStep
            index={6}
            eyebrow="Goal"
            title="What returns are you aiming for?"
            description="Tune the relative importance you give to each fund-level return multiple, from 1x through 10x. The optimiser scores every candidate portfolio size by the dot product of your weights and the simulated probabilities of reaching each multiple, then picks the size with the highest score."
          >
            <GoalWeights
              weights={inputs.goalWeights}
              fineTuning={fineTuning}
              setWeights={setGoalWeights}
              toggleFineTuning={toggleFineTuning}
            />
          </NumberedStep>
        </div>

        <div className="ps-config-cta">
          <button
            type="button"
            onClick={onOpenSimulator}
            className="btn btn--primary btn--lg"
          >
            Go to the simulator
          </button>
          <span className="ps-config-meta">
            2,000,000 Monte-Carlo runs at the optimum, scanned across 290 sizes
          </span>
        </div>
      </section>

      <style jsx>{`
        .ps-intro {
          padding: 32px 0 64px;
        }
        .ps-hero {
          display: grid;
          grid-template-columns: 1fr;
          gap: 32px;
          padding: 32px 0 64px;
          align-items: start;
        }
        @media (min-width: 980px) {
          .ps-hero {
            grid-template-columns: 1.2fr 1fr;
            gap: 56px;
            padding-top: 56px;
            padding-bottom: 80px;
          }
        }
        .ps-hero-title {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: clamp(2.2rem, 5.5vw, 3.5rem);
          line-height: 1.05;
          letter-spacing: -0.025em;
          color: var(--ink);
          margin: 20px 0 0;
        }
        .ps-hero-body {
          margin-top: 20px;
          font-family: var(--font-body);
          font-size: 1.08rem;
          color: var(--ink-soft);
          line-height: 1.6;
          max-width: 56ch;
        }
        .ps-hero-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 32px;
        }

        .ps-hero-preview {
          background: linear-gradient(160deg, var(--blue-faint) 0%, var(--surface) 70%);
          padding: 32px;
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-md);
        }
        @media (max-width: 540px) {
          .ps-hero-preview {
            padding: 24px 20px;
          }
        }
        .ps-preview-head {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }
        .ps-preview-sub {
          font-family: var(--font-body);
          font-size: 0.78rem;
          color: var(--ink-muted);
        }
        .ps-preview-num-row {
          display: flex;
          align-items: baseline;
          gap: 16px;
          margin: 24px 0 32px;
          flex-wrap: wrap;
        }
        .ps-preview-num {
          font-family: var(--font-display);
          font-variant-numeric: tabular-nums;
          font-weight: 800;
          color: var(--blue-dark);
          line-height: 1;
          font-size: clamp(3.5rem, 14vw, 6rem);
          letter-spacing: -0.04em;
        }
        .ps-preview-suffix {
          display: flex;
          flex-direction: column;
          font-family: var(--font-body);
          font-size: 0.95rem;
          color: var(--ink-muted);
          line-height: 1.3;
        }
        .ps-preview-kpis {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
        }

        .ps-config {
          padding: 32px 0;
        }
        .ps-config-head {
          max-width: 56ch;
        }
        .ps-config-title {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: clamp(1.6rem, 4vw, 2.4rem);
          letter-spacing: -0.02em;
          color: var(--ink);
          margin: 8px 0 0;
        }
        .ps-config-sub {
          margin-top: 12px;
          font-family: var(--font-body);
          font-size: 1rem;
          color: var(--ink-soft);
          line-height: 1.55;
        }
        .ps-steps {
          margin-top: 32px;
          border-top: 1px solid var(--rule);
        }
        .ps-config-cta {
          margin-top: 40px;
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
        }
        .ps-config-meta {
          font-family: var(--font-body);
          font-size: 0.85rem;
          color: var(--ink-muted);
        }
      `}</style>
    </div>
  )
}

function KPI({ label, value, blue }: { label: string; value: string; blue?: boolean }) {
  return (
    <div className="ps-pkpi">
      <span className="label">{label}</span>
      <span className={`ps-pkpi-val ${blue ? 'is-blue' : ''}`}>{value}</span>
      <style jsx>{`
        .ps-pkpi {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 16px;
          background: var(--surface);
          border-radius: var(--radius-md);
        }
        .ps-pkpi-val {
          font-family: var(--font-display);
          font-variant-numeric: tabular-nums;
          font-weight: 700;
          font-size: 1.2rem;
          letter-spacing: -0.02em;
          color: var(--ink);
        }
        .ps-pkpi-val.is-blue {
          color: var(--blue-dark);
        }
      `}</style>
    </div>
  )
}
