export type AnalyticsContext = Record<string, string | number | boolean | null>;

export type AnalyticsFriction = { kind: string; detail: string | null; at: string };

export type TrackedStep = {
  id: string;
  seq: number;
  node: string;
  offered: string[];
  choice: string | null;
  context: AnalyticsContext;
  frictions: AnalyticsFriction[];
  enteredAt: string;
  decidedAt: string | null;
};

export type OpenStep = TrackedStep & { sessionId: string };

export type ResolvedNode = { node: string; context: AnalyticsContext };
