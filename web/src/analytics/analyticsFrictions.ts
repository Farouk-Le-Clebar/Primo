import axios, { type AxiosError } from "axios";
import { RAGE_CLICK_COUNT, RAGE_CLICK_RADIUS_PX, RAGE_CLICK_WINDOW_MS } from "./analyticsConfig";
import { trackFriction } from "./analyticsTracker";

type ClickPoint = { x: number; y: number; at: number };

const IDENTIFIER_SEGMENT = /\/(?:[0-9a-f]{8}-[0-9a-f-]{27}|\d+)(?=\/|$)/gi;

let recentClicks: ClickPoint[] = [];

const describeRequest = (error: AxiosError): string => {
  const path = new URL(error.config?.url ?? "", window.location.origin).pathname.replace(IDENTIFIER_SEGMENT, "/:id");
  return `${error.response?.status ?? "network"} ${error.config?.method?.toUpperCase() ?? ""} ${path}`;
};

const isNearby = (a: ClickPoint, b: ClickPoint): boolean =>
  Math.abs(a.x - b.x) <= RAGE_CLICK_RADIUS_PX && Math.abs(a.y - b.y) <= RAGE_CLICK_RADIUS_PX;

export const detectRageClick = (event: MouseEvent, trackedKey: string | null): void => {
  const click = { x: event.clientX, y: event.clientY, at: Date.now() };
  recentClicks = [...recentClicks.filter((previous) => click.at - previous.at <= RAGE_CLICK_WINDOW_MS && isNearby(previous, click)), click];
  if (recentClicks.length < RAGE_CLICK_COUNT) return;
  trackFriction("rage_click", trackedKey ?? (event.target instanceof Element ? event.target.tagName.toLowerCase() : null));
  recentClicks = [];
};

export const startFrictionDetection = (): (() => void) => {
  const interceptor = axios.interceptors.response.use(undefined, (error: AxiosError) => {
    if (!error.config?.url?.includes("/analytics/")) trackFriction("api_error", describeRequest(error));
    return Promise.reject(error);
  });
  const handleError = (event: ErrorEvent): void => trackFriction("js_error", event.message);
  const handleRejection = (event: PromiseRejectionEvent): void =>
    trackFriction("js_error", event.reason instanceof Error ? event.reason.message : String(event.reason));
  window.addEventListener("error", handleError);
  window.addEventListener("unhandledrejection", handleRejection);
  return () => {
    axios.interceptors.response.eject(interceptor);
    window.removeEventListener("error", handleError);
    window.removeEventListener("unhandledrejection", handleRejection);
  };
};
