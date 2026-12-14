import LoadingPrimoLogo from "../../../../components/animations/LoadingPrimoLogo";
import type { AnalyticsGraph, AnalyticsNodeDetail } from "../../../../types/analytics";
import BentoCard from "../shared/BentoCard";
import NodeOptionsList from "./NodeOptionsList";
import NodeOutcomes from "./NodeOutcomes";
import NodeFrictions from "./NodeFrictions";
import { formatDuration, formatPercent, labelFor } from "./journeyFormat";

type NodeDetailCardProps = {
  node: string | null;
  detail: AnalyticsNodeDetail | undefined;
  graph: AnalyticsGraph;
  isPending: boolean;
};

export default function NodeDetailCard({ node, detail, graph, isPending }: NodeDetailCardProps) {
  const graphNode = graph.nodes.find((entry) => entry.node === node);

  return (
    <BentoCard title={node ? labelFor(node) : "Détail d’un écran"} className="@3xl:col-span-4" bodyClassName="flex flex-col gap-5">
      {!node && <p className="text-sm text-gray-500 dark:text-gray-400">Cliquez sur un écran du graphe pour voir les options proposées et les choix faits.</p>}
      {node && isPending && (
        <div className="flex justify-center py-8"><LoadingPrimoLogo className="h-8 w-8 dark:invert" /></div>
      )}
      {node && !isPending && detail && (
        <>
          <dl className="grid grid-cols-3 gap-3 text-center">
            <Metric label="Visites" value={String(detail.visits)} />
            <Metric label="Abandons" value={formatPercent(detail.abandons, detail.visits)} />
            <Metric label="Temps moyen" value={formatDuration(graphNode?.avgDwellMs ?? null)} />
          </dl>
          <section className="flex flex-col gap-2">
            <h4 className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Options proposées</h4>
            <NodeOptionsList options={detail.options} />
          </section>
          <section className="flex flex-col gap-2">
            <h4 className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Frictions</h4>
            <NodeFrictions frictions={detail.frictions} />
          </section>
          <section className="flex flex-col gap-2">
            <h4 className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Écran suivant</h4>
            <NodeOutcomes node={node} graph={graph} />
          </section>
        </>
      )}
    </BentoCard>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-gray-50 px-2 py-2 dark:bg-white/5">
      <dt className="text-[11px] text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="text-sm font-semibold tabular-nums text-gray-900 dark:text-white">{value}</dd>
    </div>
  );
}
