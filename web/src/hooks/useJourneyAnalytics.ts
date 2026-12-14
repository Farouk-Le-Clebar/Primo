import { useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getAnalyticsGraph, getAnalyticsNode, getAnalyticsOverview } from "../requests/analytics";
import type { AnalyticsFilters, AnalyticsGraph, AnalyticsNodeDetail, AnalyticsOverview, AnalyticsRange } from "../types/analytics";

const DAY_MS = 24 * 60 * 60 * 1000;

const rangeFor = (days: number, filters: AnalyticsFilters): AnalyticsRange => {
  const now = Date.now();
  return { from: new Date(now - days * DAY_MS).toISOString(), to: new Date(now).toISOString(), ...filters };
};

export function useJourneyAnalytics() {
  const [days, setDays] = useState(30);
  const [filters, setFilters] = useState<AnalyticsFilters>({});
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const range = useMemo(() => rangeFor(days, filters), [days, filters]);

  const overviewQuery = useQuery<AnalyticsOverview>({
    queryKey: ["analyticsOverview", days, filters],
    queryFn: () => getAnalyticsOverview(range),
    placeholderData: keepPreviousData,
  });
  const graphQuery = useQuery<AnalyticsGraph>({
    queryKey: ["analyticsGraph", days, filters],
    queryFn: () => getAnalyticsGraph(range),
    placeholderData: keepPreviousData,
  });
  const nodeQuery = useQuery<AnalyticsNodeDetail>({
    queryKey: ["analyticsNode", selectedNode, days, filters],
    queryFn: () => getAnalyticsNode(selectedNode as string, range),
    enabled: selectedNode !== null,
  });

  return {
    days,
    setDays,
    filters,
    setFilters,
    range,
    selectedNode,
    setSelectedNode,
    overview: overviewQuery.data,
    graph: graphQuery.data,
    nodeDetail: nodeQuery.data,
    isNodePending: nodeQuery.isFetching,
    isPending: overviewQuery.isPending || graphQuery.isPending,
    isError: overviewQuery.isError || graphQuery.isError,
    retry: () => {
      void overviewQuery.refetch();
      void graphQuery.refetch();
    },
  };
}
