import type { AnalyticsOverview } from "../../../../types/analytics";
import BentoCard from "../shared/BentoCard";
import { formatPercent, labelFor } from "./journeyFormat";

type TopExitsCardProps = { overview: AnalyticsOverview };

export default function TopExitsCard({ overview }: TopExitsCardProps) {
  return (
    <BentoCard title="Où les sessions s’arrêtent" className="flex-1">
      {overview.topExits.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">Aucune session sur la période.</p>
      ) : (
        <ol className="flex flex-col gap-2">
          {overview.topExits.map((exit) => (
            <li key={exit.node} className="flex items-center justify-between gap-3 text-sm">
              <span className="truncate text-gray-900 dark:text-white">{labelFor(exit.node)}</span>
              <span className="shrink-0 tabular-nums text-red-600 dark:text-red-400">{formatPercent(exit.count, overview.sessions)}</span>
            </li>
          ))}
        </ol>
      )}
    </BentoCard>
  );
}
