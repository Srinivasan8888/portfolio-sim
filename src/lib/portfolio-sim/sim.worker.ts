/// <reference lib="webworker" />
import { runSimulation } from './simulation'
import type { SimulationInputs, SimulationOutput } from './types'

type Req = { id: number; inputs: SimulationInputs }
type Res = { id: number; output: SimulationOutput }

self.addEventListener('message', (e: MessageEvent<Req>) => {
  const { id, inputs } = e.data
  const output = runSimulation(inputs)
  ;(self as unknown as Worker).postMessage({ id, output } satisfies Res)
})

export {}
