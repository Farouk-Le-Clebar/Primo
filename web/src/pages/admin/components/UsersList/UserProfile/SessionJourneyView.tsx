import { useMemo, useState } from "react";
import type { AnalyticsSessionRecord } from "../../../../../types/analytics";
import JourneyGraph from "../../Journeys/JourneyGraph";
import JourneyLegend from "../../Journeys/JourneyLegend";
import { sessionToGraph } from "../../Journeys/sessionGraph";
import SessionNodeVisits from "./SessionNodeVisits";

export default function SessionJourneyView({ session }: { session: AnalyticsSessionRecord }) {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const graph = useMemo(() => sessionToGraph(session.steps), [session.steps]);

  return (
    <div className="flex min-w-0 flex-1 flex-col @5xl:flex-row">
      <div className="flex min-w-0 flex-1 flex-col">
        <JourneyGraph graph={graph} selectedNode={selectedNode} onSelectNode={setSelectedNode} />
        <JourneyLegend />
      </div>
      <aside className="scrollbar-glass max-h-[520px] shrink-0 overflow-y-auto border-t border-gray-200 p-5 @5xl:w-80 @5xl:border-t-0 @5xl:border-l dark:border-white/10">
        <SessionNodeVisits session={session} node={selectedNode} />
      </aside>
    </div>
  );
}
