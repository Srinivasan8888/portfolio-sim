export type DecisionQuality = "average" | "above_average";

export type ROIUpperBound =
  | 50
  | 100
  | 200
  | 300
  | 400
  | 500
  | 1000
  | "unlimited";

export type TicketSize = "uniform" | "passive" | "active";

export type FollowOnPolicy = "all" | "selected";

export interface SimulationInputs {
  decisionQuality: DecisionQuality;
  roiUpperBound: ROIUpperBound;
  ticketSize: TicketSize;
  followOnReservePct: number; // 0-90, in 10s
  followOnPolicy: FollowOnPolicy;
  goalWeights: number[]; // length 10, indices 0..9 = 1x..10x
}

export interface SizeResult {
  portfolioSize: number;
  median: number;
  max: number;
  min: number;
  mean: number;
  probabilities: number[]; // P(return >= Mx) for M=1..10
  score: number; // weighted by goalWeights
}

export interface SimulationOutput {
  optimalSize: number;
  results: SizeResult[];
  optimal: SizeResult;
}
