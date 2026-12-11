import { MAX_FRICTION_DETAIL, MAX_FRICTIONS_PER_STEP, NEXT_STEP_DELAY_MS, OFFER_SCAN_DELAY_MS } from "./analyticsConfig";
import { enqueueStep, flushQueue } from "./analyticsQueue";
import { scanVisibleOffers } from "./analyticsOffers";
import { claimSequence, isSessionIdle, touchSession } from "./analyticsSession";
import type { AnalyticsContext, AnalyticsFriction, OpenStep, ResolvedNode } from "./analyticsTypes";

let current: OpenStep | null = null;
let lastResolved: ResolvedNode | null = null;
let pendingContext: AnalyticsContext = {};
let pendingFrictions: AnalyticsFriction[] = [];
let reopenTimer: number | undefined;
let hiddenSince: number | null = null;

const contextKey = (context: AnalyticsContext): string => JSON.stringify(context);

const isSameNode = (a: ResolvedNode | null, b: ResolvedNode): boolean =>
  a !== null && a.node === b.node && contextKey(a.context) === contextKey(b.context);

const refreshOffers = (): void => {
  if (current) current.offered = scanVisibleOffers(current.offered);
};

const openStep = (resolved: ResolvedNode): void => {
  const { sessionId, seq } = claimSequence();
  current = {
    id: crypto.randomUUID(),
    sessionId,
    seq,
    node: resolved.node,
    offered: [],
    choice: null,
    context: { ...resolved.context, ...pendingContext },
    frictions: pendingFrictions,
    enteredAt: new Date().toISOString(),
    decidedAt: null,
  };
  pendingContext = {};
  pendingFrictions = [];
  window.setTimeout(refreshOffers, OFFER_SCAN_DELAY_MS);
};

const closeStep = (choice: string | null): void => {
  if (!current) return;
  refreshOffers();
  enqueueStep({ ...current, choice, decidedAt: choice ? new Date().toISOString() : null });
  current = null;
};

export const enterNode = (resolved: ResolvedNode, leaveChoice: string): void => {
  if (isSameNode(lastResolved, resolved) && (current || reopenTimer)) return;
  window.clearTimeout(reopenTimer);
  reopenTimer = undefined;
  closeStep(leaveChoice);
  lastResolved = resolved;
  openStep(resolved);
};

export const trackChoice = (choice: string): void => {
  if (!current || !lastResolved) return;
  const resolved = lastResolved;
  touchSession();
  closeStep(choice);
  reopenTimer = window.setTimeout(() => {
    reopenTimer = undefined;
    openStep(resolved);
  }, NEXT_STEP_DELAY_MS);
};

export const addStepContext = (context: AnalyticsContext): void => {
  pendingContext = { ...pendingContext, ...context };
};

export const trackFriction = (kind: string, detail: string | null = null): void => {
  const friction = { kind, detail: detail?.slice(0, MAX_FRICTION_DETAIL) ?? null, at: new Date().toISOString() };
  if (!current) {
    pendingFrictions = [...pendingFrictions, friction].slice(0, MAX_FRICTIONS_PER_STEP);
    return;
  }
  if (current.frictions.length < MAX_FRICTIONS_PER_STEP) current.frictions = [...current.frictions, friction];
};

export const suspendTracking = (): void => {
  hiddenSince = hiddenSince ?? Date.now();
  if (current) enqueueStep({ ...current, offered: scanVisibleOffers(current.offered) });
  flushQueue();
};

export const resumeTracking = (): void => {
  if (hiddenSince !== null && isSessionIdle(hiddenSince) && lastResolved) {
    current = null;
    openStep(lastResolved);
  }
  hiddenSince = null;
};
