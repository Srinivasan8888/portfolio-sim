import type { Metadata } from 'next'
import {
  DEFAULT_INPUTS,
  runSimulation,
} from '@/lib/portfolio-sim/simulation'
import PortfolioSimulatorApp from '@/components/portfolio-sim/PortfolioSimulatorApp'

export const metadata: Metadata = {
  title: 'Portfolio Simulator',
  description:
    'Monte-Carlo your early-stage venture capital portfolio construction. Configure six factors. We scan 290 candidate sizes and run 2,000,000 portfolios at the chosen optimum to surface the best investment count for your goal.',
  openGraph: {
    title: 'Portfolio Simulator',
    description:
      'Monte-Carlo your early-stage venture capital portfolio construction. Configure six factors and surface the optimal count for your goal.',
    type: 'website',
  },
}

export default function Page() {
  // Run the default-input simulation at request time so first paint ships a
  // fully-rendered preview (no flash, no placeholders). Client useSimulation
  // re-runs in a Web Worker only when inputs actually change.
  const initialOutput = runSimulation(DEFAULT_INPUTS)
  return (
    <PortfolioSimulatorApp
      initialInputs={DEFAULT_INPUTS}
      initialOutput={initialOutput}
    />
  )
}
