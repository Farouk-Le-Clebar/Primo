import {
  ANALYTICS_EXIT_NODE,
  type AnalyticsGraph,
  type AnalyticsGraphEdge,
  type AnalyticsGraphNode,
  type AnalyticsStepRecord,
} from "../../../../types/analytics";

const elapsed = (from: string, to: string | null): number | null =>
  to ? new Date(to).getTime() - new Date(from).getTime() : null;

const average = (values: number[]): number | null =>
  values.length === 0 ? null : values.reduce((sum, value) => sum + value, 0) / values.length;

const buildNodes = (steps: AnalyticsStepRecord[]): AnalyticsGraphNode[] => {
  const grouped = new Map<string, { visits: number; exits: number; frictions: number; dwell: number[] }>();
  steps.forEach((step, index) => {
    const entry = grouped.get(step.node) ?? { visits: 0, exits: 0, frictions: 0, dwell: [] };
    const next = steps[index + 1];
    const dwell = next ? elapsed(step.enteredAt, next.enteredAt) : null;
    grouped.set(step.node, {
      visits: entry.visits + 1,
      exits: entry.exits + (next ? 0 : 1),
      frictions: entry.frictions + step.frictions.length,
      dwell: dwell === null ? entry.dwell : [...entry.dwell, dwell],
    });
  });
  return [...grouped.entries()].map(([node, entry]) => ({
    node,
    visits: entry.visits,
    sessions: 1,
    exits: entry.exits,
    frictions: entry.frictions,
    avgDwellMs: average(entry.dwell),
  }));
};

const buildEdges = (steps: AnalyticsStepRecord[]): AnalyticsGraphEdge[] =>
  steps.map((step, index) => ({
    source: step.node,
    target: steps[index + 1]?.node ?? ANALYTICS_EXIT_NODE,
    choice: step.choice,
    count: 1,
    sessions: 1,
    avgDecisionMs: elapsed(step.enteredAt, step.decidedAt),
  }));

export const sessionToGraph = (steps: AnalyticsStepRecord[]): AnalyticsGraph => ({
  nodes: buildNodes(steps),
  edges: buildEdges(steps),
});
