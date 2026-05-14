import type {
  DecisionQuality,
  ROIUpperBound,
  SimulationInputs,
  SimulationOutput,
  SizeResult,
  TicketSize,
} from './types'

// ─── Bucketed power-law distributions ──────────────────────────────────────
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

// Effective upper bound for the unbounded tail. The reference's "Unlimited"
// max-return widget shows portfolio max-return well above 3000x — so the
// per-deal cap on the unlimited bucket has to be high enough to let the
// cubic-CDF tail produce those outcomes occasionally.
function upperBoundValue(b: ROIUpperBound): number {
  return b === 'unlimited' ? 10_000 : b
}

function precomputeCdf(buckets: Bucket[]): Float64Array {
  const cdf = new Float64Array(buckets.length)
  let acc = 0
  for (let i = 0; i < buckets.length; i++) {
    acc += buckets[i].p
    cdf[i] = acc
  }
  return cdf
}

// ─── Deterministic PRNG (mulberry32) ───────────────────────────────────────
function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return function rng() {
    s = (s + 0x6d2b79f5) | 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hashInputs(inputs: SimulationInputs): number {
  const s = JSON.stringify({
    dq: inputs.decisionQuality,
    ub: inputs.roiUpperBound,
    ts: inputs.ticketSize,
    fr: inputs.followOnReservePct,
    fp: inputs.followOnPolicy,
    gw: inputs.goalWeights,
  })
  let h = 2166136261 >>> 0
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) || 1
}

// ─── Sampling ──────────────────────────────────────────────────────────────
function sampleReturn(
  buckets: Bucket[],
  cdf: Float64Array,
  cap: number,
  rng: () => number,
): number {
  const u = rng()
  for (let i = 0; i < cdf.length; i++) {
    if (u <= cdf[i]) {
      const b = buckets[i]
      const hi = Math.min(b.hi === Infinity ? cap : b.hi, cap)
      const lo = Math.min(b.lo, hi)
      if (b.hi === Infinity) {
        const x = rng()
        return lo + (hi - lo) * (1 - Math.pow(1 - x, 3))
      }
      return lo + (hi - lo) * rng()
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
  rng: () => number,
): void {
  if (policy === 'uniform') {
    const v = 1 / n
    for (let i = 0; i < n; i++) out[i] = v
    return
  }

  if (policy === 'passive') {
    let sum = 0
    for (let i = 0; i < n; i++) {
      const r = 1 + rng() * 9
      out[i] = r
      sum += r
    }
    const inv = 1 / sum
    for (let i = 0; i < n; i++) out[i] *= inv
    return
  }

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

// ─── One simulated portfolio ───────────────────────────────────────────────
function simulateOne(
  inputs: SimulationInputs,
  n: number,
  buckets: Bucket[],
  cdf: Float64Array,
  cap: number,
  returnsBuf: Float64Array,
  allocsBuf: Float64Array,
  rng: () => number,
): number {
  for (let i = 0; i < n; i++) returnsBuf[i] = sampleReturn(buckets, cdf, cap, rng)

  const initialFraction = 1 - inputs.followOnReservePct / 100
  const reserveFraction = inputs.followOnReservePct / 100
  fillAllocations(n, inputs.ticketSize, returnsBuf, allocsBuf, rng)

  let totalReturn = 0
  for (let i = 0; i < n; i++) {
    totalReturn += initialFraction * allocsBuf[i] * returnsBuf[i]
  }

  if (reserveFraction > 0) {
    let selectedAllocSum = 0
    const isAll = inputs.followOnPolicy === 'all'

    if (isAll) {
      for (let i = 0; i < n; i++) selectedAllocSum += allocsBuf[i]
    } else {
      for (let i = 0; i < n; i++) {
        const r = returnsBuf[i]
        const skip = r < 1 ? rng() < 0.3 : rng() < 0.1
        if (skip) {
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

// ─── Aggregation helper ─────────────────────────────────────────────────────
function computeSizeResult(
  n: number,
  sims: number,
  inputs: SimulationInputs,
  buckets: Bucket[],
  cdf: Float64Array,
  cap: number,
  returnsBuf: Float64Array,
  allocsBuf: Float64Array,
  scratch: Float64Array,
  totalWeight: number,
  rng: () => number,
): SizeResult {
  for (let i = 0; i < sims; i++) {
    scratch[i] = simulateOne(inputs, n, buckets, cdf, cap, returnsBuf, allocsBuf, rng)
  }
  // Sort only the populated portion. `scratch` is a single buffer reused across
  // sizes, so we get a typed-array subarray view to keep the sort tight.
  const view = scratch.subarray(0, sims)
  view.sort()

  const median = view[sims >>> 1]
  const min = view[0]
  const max = view[sims - 1]

  let mean = 0
  for (let i = 0; i < sims; i++) mean += view[i]
  mean /= sims

  const probabilities: number[] = []
  for (let m = 1; m <= 10; m++) {
    let lo = 0
    let hi = sims
    while (lo < hi) {
      const mid = (lo + hi) >>> 1
      if (view[mid] < m) lo = mid + 1
      else hi = mid
    }
    probabilities.push((sims - lo) / sims)
  }

  const score = probabilities.reduce(
    (s, p, i) => s + p * (inputs.goalWeights[i] / totalWeight),
    0,
  )

  return { portfolioSize: n, median, max, min, mean, probabilities, score }
}

// ─── Public driver ─────────────────────────────────────────────────────────
// Every integer from 1 to 290 — matches the reference simulator's candidate
// grid so the optimiser can land on the exact integer (the reference's
// default-config optimum is 254, which a step-5 grid would round to 255).
const PORTFOLIO_SIZES: number[] = (() => {
  const out: number[] = []
  for (let n = 1; n <= 290; n++) out.push(n)
  return out
})()

// Coarse-search sim count per candidate size. 50k gives ~0.5% noise per
// probability bucket — plenty for the goal score to separate the optimum
// from its neighbors with deterministic per-size seeding.
const SEARCH_SIMS = 50_000

// Fine-pass sim count at the chosen optimum. Matches the reference's
// "2,000,000 simulated portfolios of this size" claim and stabilises the
// headline KPIs — especially max return, which is a 1-in-N tail percentile.
export const SIMS_PER_SIZE = 2_000_000

export function runSimulation(inputs: SimulationInputs): SimulationOutput {
  const buckets = DIST[inputs.decisionQuality]
  const cdf = precomputeCdf(buckets)
  const cap = upperBoundValue(inputs.roiUpperBound)
  const maxN = PORTFOLIO_SIZES[PORTFOLIO_SIZES.length - 1]
  const seed = hashInputs(inputs)
  const totalWeight = inputs.goalWeights.reduce((s, w) => s + w, 0) || 1

  const returnsBuf = new Float64Array(maxN)
  const allocsBuf = new Float64Array(maxN)
  const searchScratch = new Float64Array(SEARCH_SIMS)

  // Pass 1: coarse search across all 290 candidate sizes. Per-size seed mix
  // keeps draws uncorrelated across sizes while a full re-run with the same
  // input config stays bit-stable.
  const results: SizeResult[] = PORTFOLIO_SIZES.map((n, sizeIdx) => {
    const rng = makeRng(seed ^ (sizeIdx * 0x9e3779b9))
    return computeSizeResult(
      n,
      SEARCH_SIMS,
      inputs,
      buckets,
      cdf,
      cap,
      returnsBuf,
      allocsBuf,
      searchScratch,
      totalWeight,
      rng,
    )
  })

  let optimalIdx = 0
  for (let i = 1; i < results.length; i++) {
    if (results[i].score > results[optimalIdx].score) optimalIdx = i
  }

  // Pass 2: 2,000,000-sim rerun at the chosen optimum. The XOR constant
  // perturbs the seed so the fine pass doesn't replay coarse-pass draws.
  const fineScratch = new Float64Array(SIMS_PER_SIZE)
  const fineRng = makeRng((seed ^ (optimalIdx * 0x9e3779b9)) ^ 0x85ebca77)
  const optimalFine = computeSizeResult(
    results[optimalIdx].portfolioSize,
    SIMS_PER_SIZE,
    inputs,
    buckets,
    cdf,
    cap,
    returnsBuf,
    allocsBuf,
    fineScratch,
    totalWeight,
    fineRng,
  )
  // Swap the coarse entry for the fine-resolution one so the table/chart at
  // the optimal row also shows the high-precision numbers.
  results[optimalIdx] = optimalFine

  return {
    optimalSize: optimalFine.portfolioSize,
    results,
    optimal: optimalFine,
  }
}

export const DEFAULT_INPUTS: SimulationInputs = {
  decisionQuality: 'average',
  roiUpperBound: 100,
  ticketSize: 'uniform',
  followOnReservePct: 30,
  followOnPolicy: 'all',
  goalWeights: [50, 50, 50, 50, 50, 50, 50, 50, 50, 50],
}
