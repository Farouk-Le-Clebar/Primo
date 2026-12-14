import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Route } from "lucide-react";
import LoadingPrimoLogo from "../../../../../components/animations/LoadingPrimoLogo";
import EmptyState from "../../../../../ui/EmptyState";
import { getUserAnalyticsSessions } from "../../../../../requests/analytics";
import type { AnalyticsSessionRecord } from "../../../../../types/analytics";
import BentoCard from "../../shared/BentoCard";
import { formatDate } from "../../shared/statistics";
import { formatDuration } from "../../Journeys/journeyFormat";
import SessionJourneyView from "./SessionJourneyView";

const sessionDuration = (session: AnalyticsSessionRecord): number =>
  new Date(session.lastSeenAt).getTime() - new Date(session.startedAt).getTime();

export default function UserJourneys({ userId }: { userId: string }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: sessions = [], isPending } = useQuery<AnalyticsSessionRecord[]>({
    queryKey: ["userJourneys", userId],
    queryFn: () => getUserAnalyticsSessions(userId),
  });
  const selected = sessions.find((session) => session.id === selectedId) ?? sessions[0];

  return (
    <BentoCard title="Parcours détaillés" className="@3xl:col-span-12" bodyClassName="p-0">
      {isPending && <div className="flex justify-center py-10"><LoadingPrimoLogo className="h-8 w-8 dark:invert" /></div>}
      {!isPending && sessions.length === 0 && (
        <div className="p-5">
          <EmptyState icon={Route} title="Aucun parcours" description="Aucune session rattachée à ce compte (consentement non accordé ou pas encore d’activité)." size="sm" framed={false} />
        </div>
      )}
      {!isPending && selected && (
        <div className="flex flex-col @3xl:flex-row">
          <ul className="scrollbar-glass flex max-h-[520px] shrink-0 flex-col overflow-y-auto border-b border-gray-200 @3xl:w-64 @3xl:border-r @3xl:border-b-0 dark:border-white/10">
            {sessions.map((session) => (
              <li key={session.id}>
                <button
                  onClick={() => setSelectedId(session.id)}
                  className={`flex w-full cursor-pointer flex-col gap-0.5 px-4 py-2.5 text-left transition-colors ${session.id === selected.id ? "bg-emerald-50 dark:bg-emerald-500/10" : "hover:bg-gray-50 dark:hover:bg-white/5"}`}
                >
                  <span className="text-sm text-gray-900 dark:text-white">{formatDate(session.startedAt)}</span>
                  <span className="text-xs tabular-nums text-gray-500 dark:text-gray-400">
                    {session.steps.length} étapes · {formatDuration(sessionDuration(session))} · {session.deviceType}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <SessionJourneyView key={selected.id} session={selected} />
        </div>
      )}
    </BentoCard>
  );
}
