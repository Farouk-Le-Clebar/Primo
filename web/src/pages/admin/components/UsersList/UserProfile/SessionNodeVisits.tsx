import type { AnalyticsSessionRecord } from "../../../../../types/analytics";
import { formatDuration, labelFor } from "../../Journeys/journeyFormat";
import { frictionLabel } from "../../Journeys/funnels/funnelPresets";

type SessionNodeVisitsProps = { session: AnalyticsSessionRecord; node: string | null };

const elapsed = (from: string, to: string | null): number | null =>
  to ? new Date(to).getTime() - new Date(from).getTime() : null;

export default function SessionNodeVisits({ session, node }: SessionNodeVisitsProps) {
  if (!node)
    return <p className="text-sm text-gray-500 dark:text-gray-400">Cliquez sur un écran du graphe pour voir ce qui était proposé et ce qui a été choisi.</p>;

  const lastIndex = session.steps.length - 1;
  const visits = session.steps.map((step, index) => ({ step, index })).filter(({ step }) => step.node === node);

  return (
    <div className="flex flex-col gap-4">
      <h4 className="text-sm font-medium text-gray-900 dark:text-white">{labelFor(node)}</h4>
      {visits.map(({ step, index }) => (
        <section key={step.id} className="flex flex-col gap-1.5 rounded-lg bg-gray-50 p-3 dark:bg-white/5">
          <span className="text-xs tabular-nums text-gray-500 dark:text-gray-400">
            Étape {index + 1} · +{formatDuration(elapsed(session.startedAt, step.enteredAt))}
          </span>
          {step.offered.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {step.offered.map((option) => (
                <span
                  key={option}
                  className={`rounded-md px-1.5 py-0.5 text-[11px] ${option === step.choice ? "bg-emerald-600 font-medium text-white" : "bg-white text-gray-500 dark:bg-white/5 dark:text-gray-400"}`}
                >
                  {labelFor(option)}
                </span>
              ))}
            </div>
          )}
          {step.frictions.map((friction) => (
            <span key={`${friction.kind}-${friction.at}`} className="text-[11px] text-amber-600 dark:text-amber-400">
              ⚠ {frictionLabel(friction.kind)}{friction.detail ? ` : ${friction.detail}` : ""}
            </span>
          ))}
          <span className="text-xs text-gray-600 dark:text-gray-300">
            {step.choice
              ? `Choix : ${labelFor(step.choice)} après ${formatDuration(elapsed(step.enteredAt, step.decidedAt))}`
              : index === lastIndex ? "Fin de session sur cet écran" : "Aucun choix enregistré"}
          </span>
        </section>
      ))}
    </div>
  );
}
