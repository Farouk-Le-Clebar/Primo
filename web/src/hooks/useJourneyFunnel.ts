import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getAnalyticsFunnel } from "../requests/analytics";
import type { AnalyticsFunnel, AnalyticsRange } from "../types/analytics";
import { FUNNEL_PRESETS } from "../pages/admin/components/Journeys/funnels/funnelPresets";

const MIN_STEPS = 2;
const MAX_STEPS = 8;

export function useJourneyFunnel(range: AnalyticsRange) {
  const [steps, setSteps] = useState<string[]>(FUNNEL_PRESETS[0].steps);
  const isValid = steps.length >= MIN_STEPS;

  const funnelQuery = useQuery<AnalyticsFunnel>({
    queryKey: ["analyticsFunnel", steps, range],
    queryFn: () => getAnalyticsFunnel(steps, range),
    enabled: isValid,
    placeholderData: keepPreviousData,
  });

  return {
    steps,
    setSteps,
    isValid,
    canAdd: steps.length < MAX_STEPS,
    addStep: (key: string) => setSteps((previous) => (previous.length < MAX_STEPS ? [...previous, key] : previous)),
    removeStep: (index: number) => setSteps((previous) => previous.filter((_, position) => position !== index)),
    funnel: funnelQuery.data,
    isPending: funnelQuery.isPending,
  };
}
