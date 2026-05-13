'use client'

import { useEffect, useRef, useState } from 'react'
import { useSimulation } from '@/lib/portfolio-sim/useSimulation'
import type {
  SimulationInputs,
  SimulationOutput,
} from '@/lib/portfolio-sim/types'
import SimulatorChrome, { SimulatorFooter } from './SimulatorChrome'
import IntroView from './IntroView'
import DashboardView from './DashboardView'

interface Props {
  initialInputs: SimulationInputs
  initialOutput: SimulationOutput
}

export default function PortfolioSimulatorApp({
  initialInputs,
  initialOutput,
}: Props) {
  const [view, setView] = useState<'intro' | 'simulator'>('intro')
  const [inputs, setInputs] = useState<SimulationInputs>(initialInputs)
  const [fineTuning, setFineTuning] = useState(false)
  const { output, computing } = useSimulation(inputs, initialOutput)
  const mainRef = useRef<HTMLDivElement | null>(null)

  function switchView(next: 'intro' | 'simulator') {
    setView(next)
    // Focus the new main region so screen-reader users land where they expect,
    // and scroll to top of the page so the view change is obvious.
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }, 10)
  }

  function reset() {
    setInputs(initialInputs)
    setFineTuning(false)
  }

  // Move focus to the new main region on view change for assistive tech.
  useEffect(() => {
    const el = document.getElementById('main-content')
    if (el instanceof HTMLElement) {
      el.focus({ preventScroll: true })
    }
  }, [view])

  return (
    <div className="ps-app" ref={mainRef}>
      <SimulatorChrome view={view} onSwitchView={switchView} onReset={reset} />

      {view === 'intro' ? (
        <IntroView
          inputs={inputs}
          setInputs={setInputs}
          fineTuning={fineTuning}
          toggleFineTuning={() => setFineTuning((v) => !v)}
          preview={output}
          onOpenSimulator={() => switchView('simulator')}
        />
      ) : (
        <DashboardView
          inputs={inputs}
          setInputs={setInputs}
          fineTuning={fineTuning}
          toggleFineTuning={() => setFineTuning((v) => !v)}
          output={output}
          computing={computing}
        />
      )}

      <SimulatorFooter />
    </div>
  )
}
