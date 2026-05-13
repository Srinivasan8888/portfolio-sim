'use client'

import { useEffect, useRef, useState } from 'react'
import { runSimulation } from './simulation'
import type { SimulationInputs, SimulationOutput } from './types'

interface State {
  output: SimulationOutput
  computing: boolean
}

/**
 * Run the Monte-Carlo simulation in a Web Worker, with a main-thread fallback.
 *
 * The first render uses `initialOutput` (server-rendered) so no compute fires
 * until the user actually changes an input. Subsequent input changes are
 * debounced and shipped to the worker; stale responses are dropped via a
 * monotonic request id.
 */
export function useSimulation(
  inputs: SimulationInputs,
  initialOutput: SimulationOutput,
  debounceMs = 80
): State {
  const [state, setState] = useState<State>({
    output: initialOutput,
    computing: false,
  })
  const workerRef = useRef<Worker | null>(null)
  const reqId = useRef(0)
  const firstRun = useRef(true)

  useEffect(() => {
    try {
      workerRef.current = new Worker(
        new URL('./sim.worker.ts', import.meta.url),
        { type: 'module' }
      )
    } catch {
      workerRef.current = null
    }
    return () => {
      workerRef.current?.terminate()
      workerRef.current = null
    }
  }, [])

  const key = JSON.stringify(inputs)

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false
      return
    }
    setState((s) => ({ ...s, computing: true }))
    const myId = ++reqId.current

    const handle = setTimeout(() => {
      const w = workerRef.current
      if (w) {
        const onMessage = (
          e: MessageEvent<{ id: number; output: SimulationOutput }>
        ) => {
          if (e.data.id !== myId) return
          w.removeEventListener('message', onMessage)
          if (myId !== reqId.current) return
          setState({ output: e.data.output, computing: false })
        }
        w.addEventListener('message', onMessage)
        w.postMessage({ id: myId, inputs })
      } else {
        const out = runSimulation(inputs)
        if (myId === reqId.current) setState({ output: out, computing: false })
      }
    }, debounceMs)

    return () => clearTimeout(handle)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return state
}
