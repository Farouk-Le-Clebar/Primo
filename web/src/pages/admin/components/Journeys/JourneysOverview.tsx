import { Clock, Footprints, MousePointerClick, UserCheck } from "lucide-react";
import type { AnalyticsOverview } from "../../../../types/analytics";
import AdminStatCard from "../shared/AdminStatCard";
import { formatDuration, formatPercent } from "./journeyFormat";

type JourneysOverviewProps = { overview: AnalyticsOverview };

export default function JourneysOverview({ overview }: JourneysOverviewProps) {
  const steps = overview.avgStepsPerSession === null ? "—" : overview.avgStepsPerSession.toFixed(1).replace(".", ",");

  return (
    <div className="primo-stagger grid gap-4 @xl:grid-cols-2 @3xl:col-span-12 @3xl:grid-cols-4">
      <AdminStatCard label="Sessions" value={String(overview.sessions)} detail={`${overview.users} utilisateurs identifiés`} icon={Footprints} color="violet" />
      <AdminStatCard label="Sessions identifiées" value={formatPercent(overview.identifiedSessions, overview.sessions)} detail="Consentement accordé" icon={UserCheck} color="emerald" />
      <AdminStatCard label="Durée moyenne" value={formatDuration(overview.avgSessionMs)} detail="Par session" icon={Clock} color="amber" />
      <AdminStatCard label="Étapes par session" value={steps} detail="Choix et écrans" icon={MousePointerClick} color="violet" />
    </div>
  );
}
