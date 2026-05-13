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
  setInputs: (next: SimulationInputs | ((s: SimulationInputs) => SimulationInputs)) => void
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
  { value: 'unlimited', label: 'Unlim' },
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

  const setGoal = (i: number, v: number) =>
    setInputs((s) => {
      const goalWeights = s.goalWeights.slice()
      goalWeights[i] = v
      return { ...s, goalWeights }
    })

  return (
    <div className="page ps-intro" id="main-content" tabIndex={-1}>
      {/* Editorial masthead */}
      <section className="ps-masthead">
        <span className="counter">Issue 01 · Power-law portfolios</span>
        <h1 className="ps-title">The Portfolio Simulator</h1>
        <p className="ps-sub">
          Configure six factors. We run 80,000 Monte-Carlo portfolios and tell
          you the optimal investment count for your goal.
        </p>
      </section>

      {/* Hero: editorial dek + live preview */}
      <section className="ps-hero">
        <div>
          <span className="tag tag--accent">Editorial, from the desk</span>
          <h2 className="ps-hero-title">
            Finding the right size for an early-stage venture portfolio is more
            art than science.
          </h2>
          <p className="ps-hero-body">
            There is no one-size-fits-all answer. After running billions of
            simulations, we find fund performance is shaped by six decisions.
            Walk the six steps below to set your strategy, then open the
            simulator dashboard for the full picture.
          </p>
          <div className="ps-hero-actions">
            <button
              type="button"
              onClick={onOpenSimulator}
              className="btn btn--primary"
            >
              Open the simulator →
            </button>
            <a href="#configure" className="btn btn--ghost">
              Walk the six steps
            </a>
          </div>
        </div>

        <aside className="ps-preview" aria-labelledby="preview-title">
          <div className="ps-preview-head">
            <span id="preview-title" className="ps-preview-label">
              Live preview · updates as you tune
            </span>
          </div>
          <div className="ps-preview-body">
            <div className="counter">Optimal portfolio size</div>
            <div className="ps-preview-num">{preview.optimalSize}</div>
            <div className="counter" style={{ marginTop: 8 }}>
              Weighted by your goal
            </div>

            <div className="ps-preview-kpis">
              <div className="ps-preview-kpi">
                <span className="label">Median</span>
                <span className="ps-preview-kpi-val ps-preview-kpi-val--red">
                  {fmt(preview.optimal.median)}
                </span>
              </div>
              <div className="ps-preview-kpi">
                <span className="label">Max</span>
                <span className="ps-preview-kpi-val">
                  {fmt(preview.optimal.max)}
                </span>
              </div>
              <div className="ps-preview-kpi">
                <span className="label">Min</span>
                <span className="ps-preview-kpi-val">
                  {fmt(preview.optimal.min)}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </section>

      {/* Six-step configurator */}
      <section
        className="ps-config"
        id="configure"
        aria-labelledby="factors-heading"
      >
        <div className="ps-section-bar">
          <h2 id="factors-heading" className="ps-section-title">
            The Six Factors
          </h2>
          <span className="counter">§01 to §06 · scroll &amp; configure</span>
        </div>

        <NumberedStep
          index={1}
          eyebrow="Decision quality"
          title="How do you expect to perform vs. other funds?"
          description={
            inputs.decisionQuality === 'average'
              ? 'Average funds historically yield 67.1% of investments at 0 to 1x, 26.9% at 1 to 5x, 3.1% at 5 to 10x, 1.5% at 10 to 20x, 0.83% at 20 to 50x, and 0.57% over 50x.'
              : 'Above-average funds yield 59.1% at 0 to 1x, 30.4% at 1 to 5x, 4.65% at 5 to 10x, 2.6% at 10 to 20x, 1.75% at 20 to 50x, and 1.5% over 50x.'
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
              { value: 'above_average', label: 'Above avg' },
            ]}
          />
        </NumberedStep>

        <NumberedStep
          index={2}
          eyebrow="Upper bound on ROI"
          title="What is the maximum ROI you expect from a single investment?"
          description="The power-law permits finite probability of extreme outliers. A cap brings the simulation closer to your thesis."
        >
          <PillToggle
            value={inputs.roiUpperBound}
            onChange={
              set<'roiUpperBound'>('roiUpperBound') as (
                v: ROIUpperBound,
              ) => void
            }
            options={ROI_OPTIONS}
          />
        </NumberedStep>

        <NumberedStep
          index={3}
          eyebrow="Ticket size"
          title="What is your ticket sizing policy?"
          description={
            inputs.ticketSize === 'uniform'
              ? 'Uniform: same cheque to every investment.'
              : inputs.ticketSize === 'passive'
                ? 'Passive (variable): the round dictates the cheque. Max-to-min ratio of 10.'
                : 'Active (variable): cheque proportional to expected return. Max-to-min ratio of 10.'
          }
        >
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
        </NumberedStep>

        <NumberedStep
          index={4}
          eyebrow="Follow-on reserve"
          title="What fraction of the fund do you reserve for follow-ons?"
          description="We assume a 3× round-size increase for follow-ons. Reserve capital is split across candidates in proportion to initial cheque size."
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
              ? 'All: follow on every initial investment regardless of outcome.'
              : 'Selected: prioritise initials with returns above 1x. We skip 30% of those below 1x and 10% of those at or above 1x.'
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
          eyebrow="The goal"
          title="What returns are you aiming for?"
          description="Set the relative importance of each fund-return multiple. Higher weight on 5 to 10x pushes toward concentration; weighting 1 to 3x evenly favours diversification."
        >
          <GoalWeights
            weights={inputs.goalWeights}
            fineTuning={fineTuning}
            setWeight={setGoal}
            toggleFineTuning={toggleFineTuning}
          />
        </NumberedStep>

        <div className="rule--bold" style={{ marginTop: 16 }} />

        <div className="ps-cta-row">
          <button
            type="button"
            onClick={onOpenSimulator}
            className="btn btn--primary ps-cta-btn"
          >
            Open the simulator →
          </button>
          <span className="counter">5,000 simulations × 16 portfolio sizes</span>
        </div>
      </section>

      <style jsx>{`
        .ps-intro {
          padding: 32px 0 48px;
        }
        .ps-masthead {
          text-align: center;
          padding: 16px 0 20px;
          border-bottom: 1px solid var(--ink);
        }
        .ps-title {
          font-family: var(--serif);
          font-weight: 900;
          font-size: clamp(2.4rem, 7vw, var(--fs-masthead));
          letter-spacing: 0.08em;
          text-transform: uppercase;
          line-height: 1;
          margin: 12px 0 0;
        }
        .ps-sub {
          margin: 12px auto 0;
          max-width: 56ch;
          font-family: var(--mono);
          font-size: var(--fs-tag);
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--ink-muted);
        }

        .ps-hero {
          display: grid;
          grid-template-columns: 1fr;
          gap: 32px;
          padding: 40px 0 24px;
          align-items: start;
        }
        @media (min-width: 960px) {
          .ps-hero {
            grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
            gap: 48px;
          }
        }
        .ps-hero-title {
          font-family: var(--serif);
          font-size: clamp(1.5rem, 3.6vw, 2rem);
          font-weight: 700;
          line-height: 1.2;
          margin: 14px 0 0;
        }
        .ps-hero-body {
          margin: 16px 0 0;
          font-family: var(--body);
          font-size: var(--fs-result);
          color: var(--ink-light);
          line-height: 1.6;
          max-width: 60ch;
        }
        .ps-hero-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 24px;
        }

        .ps-preview {
          background: var(--paper);
          border: 1px solid var(--ink);
          align-self: start;
        }
        .ps-preview-head {
          background: var(--ink);
          color: var(--paper);
          padding: 8px 14px;
          display: flex;
          justify-content: space-between;
        }
        .ps-preview-label {
          font-family: var(--mono);
          font-size: 0.66rem;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          font-weight: 700;
        }
        .ps-preview-body {
          padding: 24px 20px;
          background: var(--paper-dark);
        }
        .ps-preview-num {
          font-family: var(--serif);
          font-variant-numeric: tabular-nums;
          color: var(--red);
          line-height: 1;
          font-size: clamp(3.5rem, 10vw, 5.5rem);
          margin-top: 8px;
        }
        .ps-preview-kpis {
          margin-top: 24px;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1px;
          margin-left: -1px;
        }
        .ps-preview-kpi {
          background: var(--paper);
          border: 1px solid var(--ink);
          margin-left: -1px;
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .ps-preview-kpi-val {
          font-family: var(--serif);
          font-variant-numeric: tabular-nums;
          font-size: 1.5rem;
          line-height: 1;
          color: var(--ink);
        }
        .ps-preview-kpi-val--red { color: var(--red); }

        .ps-config { padding: 32px 0 0; }
        .ps-section-bar {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          border-bottom: 2px solid var(--ink);
          padding-bottom: 10px;
          margin-bottom: 4px;
        }
        .ps-section-title {
          font-family: var(--serif);
          font-size: var(--fs-section);
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin: 0;
        }
        @media (min-width: 960px) {
          .ps-section-title { font-size: var(--fs-hero); }
        }

        .ps-cta-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          padding: 32px 0 0;
        }
        .ps-cta-btn {
          font-size: 0.85rem;
          padding: 14px 24px;
          min-height: 52px;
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
