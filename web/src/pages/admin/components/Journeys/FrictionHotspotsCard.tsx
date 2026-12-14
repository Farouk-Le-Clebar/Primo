import type { AnalyticsOverview } from "../../../../types/analytics";
import BentoCard from "../shared/BentoCard";
import { frictionLabel } from "./funnels/funnelPresets";
import { labelFor } from "./journeyFormat";

type FrictionHotspotsCardProps = { overview: AnalyticsOverview; onSelectNode: (node: string) => void };

export default function FrictionHotspotsCard({ overview, onSelectNode }: FrictionHotspotsCardProps) {
  return (
    <BentoCard title="Points de friction" className="flex-1">
      {overview.frictionHotspots.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">Aucune friction détectée sur la période.</p>
      ) : (
        <ol className="flex flex-col gap-1">
          {overview.frictionHotspots.map((hotspot) => (
            <li key={`${hotspot.node}-${hotspot.kind}`}>
              <button
                onClick={() => onSelectNode(hotspot.node)}
                className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-1.5 py-1 text-left text-sm hover:bg-gray-50 dark:hover:bg-white/5"
              >
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-gray-900 dark:text-white">{labelFor(hotspot.node)}</span>
                  <span className="truncate text-xs text-gray-500 dark:text-gray-400">{frictionLabel(hotspot.kind)}</span>
                </span>
                <span className="shrink-0 tabular-nums text-amber-600 dark:text-amber-400">{hotspot.count}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </BentoCard>
  );
}
