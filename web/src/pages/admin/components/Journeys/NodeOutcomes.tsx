import { useMemo } from "react";
import { ANALYTICS_EXIT_NODE, type AnalyticsGraph } from "../../../../types/analytics";
import { formatDuration, formatPercent, labelFor } from "./journeyFormat";

type NodeOutcomesProps = { node: string; graph: AnalyticsGraph };

type Outcome = { target: string; count: number; avgDecisionMs: number | null };

const groupByTarget = (graph: AnalyticsGraph, node: string): Outcome[] => {
  const grouped = new Map<string, { count: number; weightedMs: number; timed: number }>();
  graph.edges.filter((edge) => edge.source === node).forEach((edge) => {
    const previous = grouped.get(edge.target) ?? { count: 0, weightedMs: 0, timed: 0 };
    const timed = edge.avgDecisionMs === null ? 0 : edge.count;
    grouped.set(edge.target, {
      count: previous.count + edge.count,
      weightedMs: previous.weightedMs + (edge.avgDecisionMs ?? 0) * timed,
      timed: previous.timed + timed,
    });
  });
  return [...grouped.entries()]
    .map(([target, value]) => ({ target, count: value.count, avgDecisionMs: value.timed ? value.weightedMs / value.timed : null }))
    .sort((a, b) => b.count - a.count);
};

export default function NodeOutcomes({ node, graph }: NodeOutcomesProps) {
  const outcomes = useMemo(() => groupByTarget(graph, node), [graph, node]);
  const total = outcomes.reduce((sum, outcome) => sum + outcome.count, 0);

  return (
    <ul className="flex flex-col divide-y divide-gray-100 dark:divide-white/5">
      {outcomes.map((outcome) => (
        <li key={outcome.target} className="flex items-center justify-between gap-3 py-1.5 text-xs">
          <span className={`truncate ${outcome.target === ANALYTICS_EXIT_NODE ? "text-red-600 dark:text-red-400" : "text-gray-900 dark:text-white"}`}>
            {outcome.target === node ? "Reste sur l’écran (action)" : labelFor(outcome.target)}
          </span>
          <span className="shrink-0 tabular-nums text-gray-500 dark:text-gray-400">
            {formatPercent(outcome.count, total)} · {formatDuration(outcome.avgDecisionMs)}
          </span>
        </li>
      ))}
    </ul>
  );
}
