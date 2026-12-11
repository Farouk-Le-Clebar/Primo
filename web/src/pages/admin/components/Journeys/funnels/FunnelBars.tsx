import type { AnalyticsFunnel } from "../../../../../types/analytics";
import { formatDuration, formatPercent, labelFor } from "../journeyFormat";

export default function FunnelBars({ funnel }: { funnel: AnalyticsFunnel }) {
  const start = funnel.steps[0]?.sessions ?? 0;

  if (start === 0)
    return <p className="text-sm text-gray-500 dark:text-gray-400">Aucune session n’a atteint la première étape sur la période.</p>;

  return (
    <ol className="flex flex-col gap-3">
      {funnel.steps.map((step, index) => {
        const previous = index === 0 ? step.sessions : funnel.steps[index - 1].sessions;
        const lost = previous - step.sessions;
        return (
          <li key={`${step.key}-${index}`} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-3 text-xs">
              <span className="truncate text-gray-900 dark:text-white">
                <span className="mr-1.5 tabular-nums text-gray-400">{index + 1}.</span>{labelFor(step.key)}
              </span>
              <span className="shrink-0 tabular-nums text-gray-500 dark:text-gray-400">
                {step.sessions} sessions · {formatPercent(step.sessions, start)}
                {index > 0 && ` · médiane ${formatDuration(step.medianMsFromPrevious)}`}
              </span>
            </div>
            <div className="flex h-5 overflow-hidden rounded-md bg-gray-100 dark:bg-white/10">
              <div className="h-full bg-emerald-500" style={{ width: `${(step.sessions / start) * 100}%` }} />
              {lost > 0 && <div className="h-full bg-red-400/40" style={{ width: `${(lost / start) * 100}%` }} title={`${lost} sessions perdues`} />}
            </div>
            {lost > 0 && (
              <span className="text-[11px] text-red-600 dark:text-red-400">−{lost} ({formatPercent(lost, previous)}) depuis l’étape précédente</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
