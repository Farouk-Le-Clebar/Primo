export type AnalyticsGraphNode = {
  node: string;
  visits: number;
  sessions: number;
  exits: number;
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

export type AnalyticsGraph = {
  nodes: AnalyticsGraphNode[];
  edges: AnalyticsGraphEdge[];
};

export type AnalyticsNodeOption = {
  option: string;
  offered: number;
  chosen: number;
};

export type AnalyticsNodeDetail = {
  node: string;
  visits: number;
  abandons: number;
  options: AnalyticsNodeOption[];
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

export type AnalyticsFunnelRow = {
  sessionId: string;
  node: string;
  choice: string | null;
  enteredAt: Date;
  decidedAt: Date | null;
};

export type AnalyticsFunnel = {
  totalSessions: number;
  steps: {
    key: string;
    sessions: number;
    medianMsFromPrevious: number | null;
  }[];
};

export const ANALYTICS_EXIT_NODE = '__exit__';
