import type { AnalyticsNodeDetail } from "../../../../types/analytics";
import { formatPercent, labelFor } from "./journeyFormat";

type NodeOptionsListProps = { options: AnalyticsNodeDetail["options"] };

export default function NodeOptionsList({ options }: NodeOptionsListProps) {
  if (options.length === 0)
    return <p className="text-xs text-gray-500 dark:text-gray-400">Aucune option instrumentée sur cet écran.</p>;

  return (
    <ul className="flex flex-col gap-2.5">
      {options.map((option) => (
        <li key={option.option} className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-3 text-xs">
            <span className={`truncate ${option.chosen === 0 ? "text-gray-400 dark:text-gray-500" : "text-gray-900 dark:text-white"}`}>
              {labelFor(option.option)}
            </span>
            <span className="shrink-0 tabular-nums text-gray-500 dark:text-gray-400">
              {option.chosen === 0 ? "jamais choisie" : `${option.chosen} / ${option.offered} · ${formatPercent(option.chosen, option.offered)}`}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: formatPercent(option.chosen, option.offered).replace(" ", "") }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
