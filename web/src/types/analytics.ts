export const ANALYTICS_EXIT_NODE = "__exit__";

export type AnalyticsGraphNode = {
  node: string;
  visits: number;
  sessions: number;
  exits: number;
  frictions: number;
  avgDwellMs: number | null;
};

export type AnalyticsGraphEdge = {
  source: string;
  target: string;
  choice: string | null;
  count: number;
  sessions: number;
  avgDecisionMs: number | null;
};

export type AnalyticsGraph = { nodes: AnalyticsGraphNode[]; edges: AnalyticsGraphEdge[] };

export type AnalyticsNodeDetail = {
  node: string;
  visits: number;
  abandons: number;
  options: { option: string; offered: number; chosen: number }[];
  choices: { choice: string; count: number }[];
  frictions: { kind: string; count: number }[];
};

export type AnalyticsOverview = {
  sessions: number;
  identifiedSessions: number;
  users: number;
  avgSessionMs: number | null;
  avgStepsPerSession: number | null;
  topExits: { node: string; count: number }[];
  frictionHotspots: { node: string; kind: string; count: number }[];
};

export type AnalyticsStepRecord = {
  id: string;
  seq: number;
  node: string;
  offered: string[];
  choice: string | null;
  context: Record<string, string | number | boolean | null>;
  frictions: { kind: string; detail: string | null; at: string }[];
  enteredAt: string;
  decidedAt: string | null;
};

export type AnalyticsSessionRecord = {
  id: string;
  userId: string | null;
  anonymous: boolean;
  ipAddress: string | null;
  browser: string | null;
  os: string | null;
  deviceType: string;
  country: string | null;
  startedAt: string;
  lastSeenAt: string;
  steps: AnalyticsStepRecord[];
};

export type AnalyticsFilters = {
  device?: "desktop" | "mobile" | "tablet";
  visitor?: "new" | "returning";
  identity?: "identified" | "anonymous";
  feature?: string;
};

export type AnalyticsRange = { from: string; to: string } & AnalyticsFilters;

export type AnalyticsFunnel = {
  totalSessions: number;
  steps: { key: string; sessions: number; medianMsFromPrevious: number | null }[];
};
