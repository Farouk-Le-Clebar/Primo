import { ANALYTICS_EXIT_NODE, type AnalyticsGraph, type AnalyticsGraphNode } from "../../../../types/analytics";

export const NODE_WIDTH = 176;
export const NODE_HEIGHT = 70;
const COLUMN_GAP = 96;
const ROW_GAP = 28;
const PADDING = 24;
const BACK_ARC_DEPTH = 40;

export type PositionedNode = AnalyticsGraphNode & { x: number; y: number; depth: number; actions: number };

export type PositionedLink = {
  source: string;
  target: string;
  count: number;
  path: string;
  width: number;
  intensity: number;
  backward: boolean;
};

export type JourneyLayout = { nodes: PositionedNode[]; links: PositionedLink[]; width: number; height: number };

type Transition = { source: string; target: string; count: number };

const mergeTransitions = (graph: AnalyticsGraph): Transition[] => {
  const merged = new Map<string, Transition>();
  graph.edges
    .filter((edge) => edge.target !== ANALYTICS_EXIT_NODE && edge.target !== edge.source)
    .forEach((edge) => {
      const key = `${edge.source}>${edge.target}`;
      const previous = merged.get(key);
      merged.set(key, {
        source: edge.source,
        target: edge.target,
        count: (previous?.count ?? 0) + edge.count,
      });
    });
  return [...merged.values()].sort((a, b) => b.count - a.count);
};

const computeDepths = (nodes: AnalyticsGraphNode[], transitions: Transition[]): Map<string, number> => {
  const root = nodes.find((node) => node.node === "map")?.node ?? nodes[0]?.node;
  const depths = new Map<string, number>(root ? [[root, 0]] : []);
  const queue = root ? [root] : [];
  while (queue.length > 0) {
    const current = queue.shift() as string;
    transitions
      .filter((transition) => transition.source === current && !depths.has(transition.target))
      .forEach((transition) => {
        depths.set(transition.target, (depths.get(current) ?? 0) + 1);
        queue.push(transition.target);
      });
  }
  const orphanDepth = Math.max(0, ...depths.values()) + 1;
  nodes.forEach((node) => depths.has(node.node) || depths.set(node.node, orphanDepth));
  return depths;
};

const selfActions = (graph: AnalyticsGraph, node: string): number =>
  graph.edges.filter((edge) => edge.source === node && edge.target === node).reduce((total, edge) => total + edge.count, 0);

const positionNodes = (graph: AnalyticsGraph, depths: Map<string, number>): PositionedNode[] => {
  const rows = new Map<number, number>();
  return [...graph.nodes]
    .sort((a, b) => (depths.get(a.node) ?? 0) - (depths.get(b.node) ?? 0) || b.visits - a.visits)
    .map((node) => {
      const depth = depths.get(node.node) ?? 0;
      const row = rows.get(depth) ?? 0;
      rows.set(depth, row + 1);
      return {
        ...node,
        depth,
        actions: selfActions(graph, node.node),
        x: PADDING + depth * (NODE_WIDTH + COLUMN_GAP),
        y: PADDING + row * (NODE_HEIGHT + ROW_GAP),
      };
    });
};

const linkPath = (from: PositionedNode, to: PositionedNode): { path: string; backward: boolean } => {
  if (to.depth > from.depth) {
    const startX = from.x + NODE_WIDTH;
    const startY = from.y + NODE_HEIGHT / 2;
    const endY = to.y + NODE_HEIGHT / 2;
    const middle = (startX + to.x) / 2;
    return { path: `M ${startX} ${startY} C ${middle} ${startY}, ${middle} ${endY}, ${to.x} ${endY}`, backward: false };
  }
  const startX = from.x + NODE_WIDTH / 2;
  const endX = to.x + NODE_WIDTH / 2;
  const startY = from.y + NODE_HEIGHT;
  const endY = to.y + NODE_HEIGHT;
  const bottom = Math.max(startY, endY) + BACK_ARC_DEPTH;
  return { path: `M ${startX} ${startY} C ${startX} ${bottom}, ${endX} ${bottom}, ${endX} ${endY}`, backward: true };
};

export const layoutJourneyGraph = (graph: AnalyticsGraph): JourneyLayout => {
  const transitions = mergeTransitions(graph);
  const nodes = positionNodes(graph, computeDepths(graph.nodes, transitions));
  const byKey = new Map(nodes.map((node) => [node.node, node]));
  const maxCount = Math.max(1, ...transitions.map((transition) => transition.count));
  const links = transitions.flatMap((transition) => {
    const from = byKey.get(transition.source);
    const to = byKey.get(transition.target);
    if (!from || !to) return [];
    const ratio = transition.count / maxCount;
    return [{ ...transition, ...linkPath(from, to), width: 1.5 + ratio * 8, intensity: 0.3 + ratio * 0.7 }];
  });
  const width = Math.max(0, ...nodes.map((node) => node.x + NODE_WIDTH)) + PADDING;
  const height = Math.max(0, ...nodes.map((node) => node.y + NODE_HEIGHT)) + PADDING + BACK_ARC_DEPTH * 2;
  return { nodes, links, width, height };
};
