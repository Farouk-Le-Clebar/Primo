import type { AnalyticsNodeDetail } from "../../../../types/analytics";
import { frictionLabel } from "./funnels/funnelPresets";

export default function NodeFrictions({ frictions }: { frictions: AnalyticsNodeDetail["frictions"] }) {
  if (frictions.length === 0) return <p className="text-xs text-gray-500 dark:text-gray-400">Aucune friction détectée.</p>;

  return (
    <ul className="flex flex-col gap-1.5">
      {frictions.map((friction) => (
        <li key={friction.kind} className="flex items-center justify-between gap-3 text-xs">
          <span className="text-gray-900 dark:text-white">{frictionLabel(friction.kind)}</span>
          <span className="tabular-nums text-amber-600 dark:text-amber-400">{friction.count}</span>
        </li>
      ))}
    </ul>
  );
}
