import { ANALYTICS_ENDPOINT, MAX_BATCH_SIZE, MAX_OFFERED, TRACK_KEY_PATTERN } from "./analyticsConfig";
import { hasConsent } from "./analyticsConsent";
import { isReturningSession } from "./analyticsSession";
import type { OpenStep, TrackedStep } from "./analyticsTypes";

const pending = new Map<string, Map<string, TrackedStep>>();

const isTrackKey = (value: string | null): value is string => value !== null && TRACK_KEY_PATTERN.test(value);

const sanitize = (step: OpenStep): TrackedStep | null => {
  if (!isTrackKey(step.node)) return null;
  return {
    id: step.id,
    seq: step.seq,
    node: step.node,
    context: step.context,
    frictions: step.frictions,
    enteredAt: step.enteredAt,
    decidedAt: step.decidedAt,
    offered: step.offered.filter(isTrackKey).slice(0, MAX_OFFERED),
    choice: isTrackKey(step.choice) ? step.choice : null,
  };
};

const send = (sessionId: string, steps: TrackedStep[]): void => {
  const token = localStorage.getItem("token");
  void fetch(ANALYTICS_ENDPOINT, {
    method: "POST",
    keepalive: true,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({ sessionId, consent: hasConsent(), returning: isReturningSession(sessionId), steps }),
  }).catch(() => undefined);
};

export const flushQueue = (): void => {
  pending.forEach((steps, sessionId) => {
    const batch = [...steps.values()];
    for (let start = 0; start < batch.length; start += MAX_BATCH_SIZE)
      send(sessionId, batch.slice(start, start + MAX_BATCH_SIZE));
  });
  pending.clear();
};

export const enqueueStep = (step: OpenStep): void => {
  const clean = sanitize(step);
  if (!clean) return;
  const steps = pending.get(step.sessionId) ?? new Map<string, TrackedStep>();
  steps.set(clean.id, clean);
  pending.set(step.sessionId, steps);
  if (steps.size >= MAX_BATCH_SIZE) flushQueue();
};
