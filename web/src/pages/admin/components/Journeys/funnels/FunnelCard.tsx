import { useMemo } from "react";
import LoadingPrimoLogo from "../../../../../components/animations/LoadingPrimoLogo";
import { useJourneyFunnel } from "../../../../../hooks/useJourneyFunnel";
import type { AnalyticsGraph, AnalyticsRange } from "../../../../../types/analytics";
import BentoCard from "../../shared/BentoCard";
import FunnelBars from "./FunnelBars";
import FunnelEditor from "./FunnelEditor";
import { FUNNEL_PRESETS } from "./funnelPresets";

type FunnelCardProps = { graph: AnalyticsGraph; range: AnalyticsRange };

const availableKeysFrom = (graph: AnalyticsGraph): string[] => {
  const keys = new Set<string>();
  graph.nodes.forEach((node) => {
    keys.add(node.node);
    const group = node.node.split(".").slice(0, -1).join(".");
    if (group) keys.add(`${group}.*`);
  });
  graph.edges.forEach((edge) => edge.choice && !edge.choice.startsWith("nav:") && keys.add(edge.choice));
  return [...keys].sort();
};

export default function FunnelCard({ graph, range }: FunnelCardProps) {
  const funnel = useJourneyFunnel(range);
  const availableKeys = useMemo(() => availableKeysFrom(graph), [graph]);
  const preset = FUNNEL_PRESETS.find((entry) => entry.steps.join(",") === funnel.steps.join(","));

  return (
    <BentoCard
      title="Entonnoir"
      className="@3xl:col-span-8"
      bodyClassName="flex flex-col gap-4"
      action={
        <select
          aria-label="Entonnoir prédéfini"
          value={preset?.id ?? ""}
          onChange={(event) => {
            const next = FUNNEL_PRESETS.find((entry) => entry.id === event.target.value);
            if (next) funnel.setSteps(next.steps);
          }}
          className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs text-gray-900 dark:border-white/10 dark:bg-[#171717] dark:text-white"
        >
          {!preset && <option value="">Personnalisé</option>}
          {FUNNEL_PRESETS.map((entry) => <option key={entry.id} value={entry.id}>{entry.label}</option>)}
        </select>
      }
    >
      <FunnelEditor steps={funnel.steps} availableKeys={availableKeys} canAdd={funnel.canAdd} onAdd={funnel.addStep} onRemove={funnel.removeStep} />
      {!funnel.isValid && <p className="text-sm text-gray-500 dark:text-gray-400">Ajoutez au moins deux étapes.</p>}
      {funnel.isValid && funnel.isPending && <div className="flex justify-center py-6"><LoadingPrimoLogo className="h-8 w-8 dark:invert" /></div>}
      {funnel.isValid && !funnel.isPending && funnel.funnel && <FunnelBars funnel={funnel.funnel} />}
    </BentoCard>
  );
}
