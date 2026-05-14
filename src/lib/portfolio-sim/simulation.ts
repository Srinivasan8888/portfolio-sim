import type {
  DecisionQuality,
  ROIUpperBound,
  SimulationInputs,
  SimulationOutput,
  SizeResult,
  TicketSize,
} from './types'

// ─── Distributions (exact bucket probabilities published by the reference) ───
interface Bucket {
  p: number
  lo: number
  hi: number
}

const DIST: Record<DecisionQuality, Bucket[]> = {
  average: [
    { p: 0.671, lo: 0, hi: 1 },
    { p: 0.269, lo: 1, hi: 5 },
    { p: 0.031, lo: 5, hi: 10 },
    { p: 0.015, lo: 10, hi: 20 },
    { p: 0.0083, lo: 20, hi: 50 },
    { p: 0.0057, lo: 50, hi: Infinity },
  ],
  above_average: [
    { p: 0.591, lo: 0, hi: 1 },
    { p: 0.304, lo: 1, hi: 5 },
    { p: 0.0465, lo: 5, hi: 10 },
    { p: 0.026, lo: 10, hi: 20 },
    { p: 0.0175, lo: 20, hi: 50 },
    { p: 0.015, lo: 50, hi: Infinity },
  ],
}

function upperBoundValue(b: ROIUpperBound): number {
  return b === 'unlimited' ? 2000 : b
}

// Pre-compute the cumulative buckets so sampleReturn can do a tight inline loop.
function precomputeCdf(buckets: Bucket[]): Float64Array {
  const cdf = new Float64Array(buckets.length)
  let acc = 0
  for (let i = 0; i < buckets.length; i++) {
    acc += buckets[i].p
    cdf[i] = acc
  }
  return cdf
}

function sampleReturn(buckets: Bucket[], cdf: Float64Array, cap: number): number {
  const u = Math.random()
  for (let i = 0; i < cdf.length; i++) {
    if (u <= cdf[i]) {
      const b = buckets[i]
      const hi = Math.min(b.hi === Infinity ? cap : b.hi, cap)
      const lo = Math.min(b.lo, hi)
      if (b.hi === Infinity) {
        const x = Math.random()
        return lo + (hi - lo) * (1 - Math.pow(1 - x, 3))
      }
      return lo + (hi - lo) * Math.random()
    }
  }
  return 0
}

// ─── Ticket allocation (10:1 max-to-min ratio enforced) ────────────────────
function fillAllocations(
  n: number,
  policy: TicketSize,
  returns: Float64Array,
  out: Float64Array,
): void {
  if (policy === 'uniform') {
    const v = 1 / n
    for (let i = 0; i < n; i++) out[i] = v
    return
  }

  if (policy === 'passive') {
    let sum = 0
    for (let i = 0; i < n; i++) {
      const r = 1 + Math.random() * 9
      out[i] = r
      sum += r
    }
    const inv = 1 / sum
    for (let i = 0; i < n; i++) out[i] *= inv
    return
  }

  // active: scale ∝ return, clamped so max ≤ 10 × min
  let minV = Infinity
  let maxV = -Infinity
  for (let i = 0; i < n; i++) {
    const v = returns[i] < 0.5 ? 0.5 : returns[i]
    out[i] = v
    if (v < minV) minV = v
    if (v > maxV) maxV = v
  }
  let sum = 0
  if (maxV / minV > 10) {
    const denom = maxV - minV
    for (let i = 0; i < n; i++) {
      out[i] = minV + ((out[i] - minV) * 9 * minV) / denom
      sum += out[i]
    }
  } else {
    for (let i = 0; i < n; i++) sum += out[i]
  }
  const inv = 1 / sum
  for (let i = 0; i < n; i++) out[i] *= inv
}

// ─── Single-portfolio simulation ───────────────────────────────────────────
function simulateOne(
  inputs: SimulationInputs,
  n: number,
  buckets: Bucket[],
  cdf: Float64Array,
  cap: number,
  returnsBuf: Float64Array,
  allocsBuf: Float64Array,
): number {
  for (let i = 0; i < n; i++) returnsBuf[i] = sampleReturn(buckets, cdf, cap)

  const initialFraction = 1 - inputs.followOnReservePct / 100
  const reserveFraction = inputs.followOnReservePct / 100
  fillAllocations(n, inputs.ticketSize, returnsBuf, allocsBuf)

  let totalReturn = 0
  for (let i = 0; i < n; i++) totalReturn += initialFraction * allocsBuf[i] * returnsBuf[i]

  if (reserveFraction > 0) {
    // Selected policy skips 30% of <1x and 10% of ≥1x
    let selectedAllocSum = 0
    const isAll = inputs.followOnPolicy === 'all'
    // First pass: mark inclusion + accumulate alloc sum across included deals.
    // Tracking inclusion via Math.random in a second pass would re-roll; we
    // need to commit once. Use a sentinel in returnsBuf: store -1 in allocs
    // for skipped indices.
    if (isAll) {
      for (let i = 0; i < n; i++) selectedAllocSum += allocsBuf[i]
    } else {
      for (let i = 0; i < n; i++) {
        const r = returnsBuf[i]
        const skip = r < 1 ? Math.random() < 0.3 : Math.random() < 0.1
        if (skip) {
          // mark as skipped by negating alloc
          allocsBuf[i] = -allocsBuf[i]
        } else {
          selectedAllocSum += allocsBuf[i]
        }
      }
    }

    if (selectedAllocSum > 0) {
      const invSum = 1 / selectedAllocSum
      for (let i = 0; i < n; i++) {
        const a = allocsBuf[i]
        if (a < 0) continue
        const followOnCapital = reserveFraction * (a * invSum)
        totalReturn += followOnCapital * returnsBuf[i]
      }
    }
  }

  return totalReturn
}

// ─── Public driver ─────────────────────────────────────────────────────────
const PORTFOLIO_SIZES = [
  5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 90, 110, 130, 150, 175, 200,
]

// Tuned for interactive use. The published headline ("2,000,000 simulated
// portfolios of this size") requires ~30 seconds per recalc in a browser
// worker; 50,000 lands within ~1 second with statistically equivalent results
// for everything except the very-low-probability tail cells. Bump to
// 2_000_000 to match the reference exactly.
export const SIMS_PER_SIZE = 50_000

export function runSimulation(inputs: SimulationInputs): SimulationOutput {
  const buckets = DIST[inputs.decisionQuality]
  const cdf = precomputeCdf(buckets)
  const cap = upperBoundValue(inputs.roiUpperBound)
  const maxN = PORTFOLIO_SIZES[PORTFOLIO_SIZES.length - 1]

  // Buffers reused across every single simulation in this run.
  const returnsBuf = new Float64Array(maxN)
  const allocsBuf = new Float64Array(maxN)
  const simResults = new Float64Array(SIMS_PER_SIZE)

  const results: SizeResult[] = PORTFOLIO_SIZES.map((n) => {
    for (let i = 0; i < SIMS_PER_SIZE; i++) {
      simResults[i] = simulateOne(inputs, n, buckets, cdf, cap, returnsBuf, allocsBuf)
    }

    // Sort (typed-array sort is native and fast).
    simResults.sort()

    const median = simResults[Math.floor(SIMS_PER_SIZE / 2)]
    const min = simResults[0]
    const max = simResults[SIMS_PER_SIZE - 1]

    let mean = 0
    for (let i = 0; i < SIMS_PER_SIZE; i++) mean += simResults[i]
    mean /= SIMS_PER_SIZE

    const probabilities: number[] = []
    for (let m = 1; m <= 10; m++) {
      // P(return ≥ m) — binary search lower bound on the sorted array
      let lo = 0
      let hi = SIMS_PER_SIZE
      while (lo < hi) {
        const mid = (lo + hi) >>> 1
        if (simResults[mid] < m) lo = mid + 1
        else hi = mid
      }
      probabilities.push((SIMS_PER_SIZE - lo) / SIMS_PER_SIZE)
    }

    const totalWeight = inputs.goalWeights.reduce((s, w) => s + w, 0) || 1
    const score = probabilities.reduce(
      (s, p, i) => s + p * (inputs.goalWeights[i] / totalWeight),
      0,
    )

    return {
      portfolioSize: n,
      median,
      max,
      min,
      mean,
      probabilities,
      score,
    }
  })

  const optimal = results.reduce(
    (best, r) => (r.score > best.score ? r : best),
    results[0],
  )

  return {
    optimalSize: optimal.portfolioSize,
    results,
    optimal,
  }
}

export const DEFAULT_INPUTS: SimulationInputs = {
  decisionQuality: 'average',
  roiUpperBound: 100,
  ticketSize: 'uniform',
  followOnReservePct: 30,
  followOnPolicy: 'all',
  goalWeights: [10, 9, 7, 5, 4, 3, 2, 2, 1, 1],
}
