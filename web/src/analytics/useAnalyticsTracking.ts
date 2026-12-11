import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { FLUSH_INTERVAL_MS } from "./analyticsConfig";
import { findTrackedKey } from "./analyticsOffers";
import { detectRageClick, startFrictionDetection } from "./analyticsFrictions";
import { flushQueue } from "./analyticsQueue";
import { enterNode, resumeTracking, suspendTracking, trackChoice } from "./analyticsTracker";
import { resolveNode } from "./resolveNode";

const startListeners = (): (() => void) => {
  const handleClick = (event: MouseEvent): void => {
    const key = findTrackedKey(event.target);
    detectRageClick(event, key);
    if (key) trackChoice(key);
  };
  const handleVisibility = (): void => (document.visibilityState === "hidden" ? suspendTracking() : resumeTracking());
  const stopFrictionDetection = startFrictionDetection();
  const interval = window.setInterval(flushQueue, FLUSH_INTERVAL_MS);
  document.addEventListener("click", handleClick, true);
  document.addEventListener("visibilitychange", handleVisibility);
  window.addEventListener("pagehide", suspendTracking);
  return () => {
    stopFrictionDetection();
    window.clearInterval(interval);
    document.removeEventListener("click", handleClick, true);
    document.removeEventListener("visibilitychange", handleVisibility);
    window.removeEventListener("pagehide", suspendTracking);
  };
};

export function useAnalyticsTracking(): void {
  const { pathname, search } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => startListeners(), []);

  useEffect(() => {
    const resolved = resolveNode(pathname, search);
    enterNode(resolved, navigationType === "POP" ? "back" : `nav:${resolved.node}`.slice(0, 64));
  }, [pathname, search, navigationType]);
}
