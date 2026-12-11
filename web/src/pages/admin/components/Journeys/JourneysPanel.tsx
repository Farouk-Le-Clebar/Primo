import LoadingPrimoLogo from "../../../../components/animations/LoadingPrimoLogo";
import { useJourneyAnalytics } from "../../../../hooks/useJourneyAnalytics";
import BentoCard from "../shared/BentoCard";
import JourneyGraph from "./JourneyGraph";
import JourneyLegend from "./JourneyLegend";
import JourneysOverview from "./JourneysOverview";
import NodeDetailCard from "./NodeDetailCard";
import TopExitsCard from "./TopExitsCard";
import JourneysFilters from "./JourneysFilters";
import FrictionHotspotsCard from "./FrictionHotspotsCard";
import FunnelCard from "./funnels/FunnelCard";

const PERIODS = [7, 30, 90];

export default function JourneysPanel() {
  const journeys = useJourneyAnalytics();

  if (journeys.isError)
    return (
      <div role="alert" className="text-sm text-gray-500">
        Impossible de charger les parcours.{" "}
        <button className="underline cursor-pointer" onClick={journeys.retry}>Réessayer</button>
      </div>
    );

  if (journeys.isPending || !journeys.overview || !journeys.graph)
    return (
      <div className="flex justify-center py-24">
        <LoadingPrimoLogo className="h-10 w-10 dark:invert" />
      </div>
    );

  return (
    <div className="flex flex-col gap-4">
      <div className="primo-page-enter flex flex-wrap items-center justify-between gap-2">
        <JourneysFilters filters={journeys.filters} graph={journeys.graph} onChange={journeys.setFilters} />
        <select
          aria-label="Période des parcours"
          className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-900 shadow-sm dark:border-white/10 dark:bg-[#171717] dark:text-white"
          value={journeys.days}
          onChange={(event) => journeys.setDays(Number(event.target.value))}
        >
          {PERIODS.map((period) => (
            <option key={period} value={period}>{period} derniers jours</option>
          ))}
        </select>
      </div>
      <div className="primo-stagger grid grid-cols-1 gap-4 @3xl:grid-cols-12">
        <JourneysOverview overview={journeys.overview} />
        <BentoCard title="Graphe des parcours" className="@3xl:col-span-8" bodyClassName="p-0">
          {journeys.graph.nodes.length === 0 ? (
            <p className="p-5 text-sm text-gray-500 dark:text-gray-400">Aucun parcours enregistré sur la période.</p>
          ) : (
            <>
              <JourneyGraph graph={journeys.graph} selectedNode={journeys.selectedNode} onSelectNode={journeys.setSelectedNode} />
              <JourneyLegend />
            </>
          )}
        </BentoCard>
        <NodeDetailCard node={journeys.selectedNode} detail={journeys.nodeDetail} graph={journeys.graph} isPending={journeys.isNodePending} />
        <FunnelCard graph={journeys.graph} range={journeys.range} />
        <div className="flex flex-col gap-4 @3xl:col-span-4">
          <FrictionHotspotsCard overview={journeys.overview} onSelectNode={journeys.setSelectedNode} />
          <TopExitsCard overview={journeys.overview} />
        </div>
      </div>
    </div>
  );
}
