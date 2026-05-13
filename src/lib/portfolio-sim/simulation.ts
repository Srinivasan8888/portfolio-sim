import type {
  DecisionQuality,
  ROIUpperBound,
  SimulationInputs,
  SimulationOutput,
  SizeResult,
  TicketSize,
} from "./types";

interface Bucket {
  p: number;
  lo: number;
  hi: number;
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
};

function upperBoundValue(b: ROIUpperBound): number {
  return b === "unlimited" ? 2000 : b;
}

function sampleReturn(
  buckets: Bucket[],
  cap: number,
  r: () => number
): number {
  const u = r();
  let acc = 0;
  for (const b of buckets) {
    acc += b.p;
    if (u <= acc) {
      const hi = Math.min(b.hi === Infinity ? cap : b.hi, cap);
      const lo = Math.min(b.lo, hi);
      if (b.hi === Infinity) {
        const x = r();
        return lo + (hi - lo) * (1 - Math.pow(1 - x, 3));
      }
      return lo + (hi - lo) * r();
    }
  }
  return 0;
}

function ticketAllocations(
  n: number,
  policy: TicketSize,
  expectedReturns: number[]
): number[] {
  if (policy === "uniform") {
    return new Array(n).fill(1 / n);
  }
  if (policy === "passive") {
    const raw = new Array(n).fill(0).map(() => 1 + Math.random() * 9);
    const sum = raw.reduce((a, b) => a + b, 0);
    return raw.map((v) => v / sum);
  }
  const clamped = expectedReturns.map((v) => Math.max(v, 0.5));
  const minV = Math.min(...clamped);
  const maxV = Math.max(...clamped);
  const ratio = maxV / minV;
  const adjusted =
    ratio > 10
      ? clamped.map((v) => minV + ((v - minV) * 9 * minV) / (maxV - minV))
      : clamped;
  const sum = adjusted.reduce((a, b) => a + b, 0);
  return adjusted.map((v) => v / sum);
}

function simulateOne(inputs: SimulationInputs, n: number): number {
  const buckets = DIST[inputs.decisionQuality];
  const cap = upperBoundValue(inputs.roiUpperBound);

  const returns = new Array(n)
    .fill(0)
    .map(() => sampleReturn(buckets, cap, Math.random));

  const initialFraction = 1 - inputs.followOnReservePct / 100;
  const reserveFraction = inputs.followOnReservePct / 100;
  const allocs = ticketAllocations(n, inputs.ticketSize, returns);

  let totalReturn = 0;
  for (let i = 0; i < n; i++) {
    totalReturn += initialFraction * allocs[i] * returns[i];
  }

  if (reserveFraction > 0) {
    const followOnMask = returns.map((r) => {
      if (inputs.followOnPolicy === "all") return true;
      if (r < 1) return Math.random() > 0.3;
      return Math.random() > 0.1;
    });

    let selectedAllocSum = 0;
    for (let i = 0; i < n; i++) if (followOnMask[i]) selectedAllocSum += allocs[i];

    if (selectedAllocSum > 0) {
      for (let i = 0; i < n; i++) {
        if (!followOnMask[i]) continue;
        const followOnCapital =
          reserveFraction * (allocs[i] / selectedAllocSum);
        totalReturn += followOnCapital * returns[i];
      }
    }
  }

  return totalReturn;
}

const PORTFOLIO_SIZES = [
  5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 90, 110, 130, 150, 175, 200,
];

const SIMS_PER_SIZE = 5000;

export function runSimulation(inputs: SimulationInputs): SimulationOutput {
  const results: SizeResult[] = PORTFOLIO_SIZES.map((n) => {
    const returns = new Array(SIMS_PER_SIZE);
    for (let i = 0; i < SIMS_PER_SIZE; i++) {
      returns[i] = simulateOne(inputs, n);
    }
    returns.sort((a, b) => a - b);
    const median = returns[Math.floor(SIMS_PER_SIZE / 2)];
    const min = returns[0];
    const max = returns[SIMS_PER_SIZE - 1];
    const mean = returns.reduce((s, v) => s + v, 0) / SIMS_PER_SIZE;

    const probabilities: number[] = [];
    for (let m = 1; m <= 10; m++) {
      let lo = 0;
      let hi = SIMS_PER_SIZE;
      while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (returns[mid] < m) lo = mid + 1;
        else hi = mid;
      }
      probabilities.push((SIMS_PER_SIZE - lo) / SIMS_PER_SIZE);
    }

    const totalWeight = inputs.goalWeights.reduce((s, w) => s + w, 0) || 1;
    const score = probabilities.reduce(
      (s, p, i) => s + p * (inputs.goalWeights[i] / totalWeight),
      0
    );

    return {
      portfolioSize: n,
      median,
      max,
      min,
      mean,
      probabilities,
      score,
    };
  });

  const optimal = results.reduce(
    (best, r) => (r.score > best.score ? r : best),
    results[0]
  );

  return {
    optimalSize: optimal.portfolioSize,
    results,
    optimal,
  };
}

export const DEFAULT_INPUTS: SimulationInputs = {
  decisionQuality: "average",
  roiUpperBound: 100,
  ticketSize: "uniform",
  followOnReservePct: 30,
  followOnPolicy: "all",
  goalWeights: [10, 9, 7, 5, 4, 3, 2, 2, 1, 1],
};
