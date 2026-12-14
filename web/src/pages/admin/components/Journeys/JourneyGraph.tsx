import { useId, useMemo } from "react";
import type { AnalyticsGraph } from "../../../../types/analytics";
import JourneyGraphNode from "./JourneyGraphNode";
import { layoutJourneyGraph, type PositionedLink } from "./journeyLayout";
import { labelFor } from "./journeyFormat";

type JourneyGraphProps = {
  graph: AnalyticsGraph;
  selectedNode: string | null;
  onSelectNode: (node: string) => void;
};

const ARROW_SIZE = 7;

export default function JourneyGraph({ graph, selectedNode, onSelectNode }: JourneyGraphProps) {
  const layout = useMemo(() => layoutJourneyGraph(graph), [graph]);
  const markerId = useId().replace(/:/g, "");
  const isDimmed = (link: PositionedLink): boolean =>
    selectedNode !== null && link.source !== selectedNode && link.target !== selectedNode;

  return (
    <div className="scrollbar-glass overflow-auto">
      <svg width={layout.width} height={layout.height} role="img" aria-label="Graphe des parcours utilisateurs">
        <defs>
          {(["forward", "backward"] as const).map((direction) => (
            <marker
              key={direction}
              id={`${markerId}-${direction}`}
              viewBox="0 0 10 10"
              refX="10"
              refY="5"
              markerUnits="userSpaceOnUse"
              markerWidth={ARROW_SIZE}
              markerHeight={ARROW_SIZE}
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" className={direction === "forward" ? "fill-emerald-500" : "fill-amber-400"} />
            </marker>
          ))}
        </defs>
        {layout.links.map((link) => (
          <g key={`${link.source}>${link.target}`} className={`transition-opacity ${isDimmed(link) ? "opacity-15" : "opacity-100"}`}>
            <path
              d={link.path}
              fill="none"
              strokeWidth={link.width}
              strokeOpacity={link.intensity}
              strokeDasharray={link.backward ? "6 4" : undefined}
              markerEnd={`url(#${markerId}-${link.backward ? "backward" : "forward"})`}
              className={link.backward ? "stroke-amber-400" : "stroke-emerald-500"}
            >
              <title>{`${labelFor(link.source)} → ${labelFor(link.target)} : ${link.count} passages`}</title>
            </path>
          </g>
        ))}
        {layout.nodes.map((node) => (
          <JourneyGraphNode key={node.node} node={node} selected={node.node === selectedNode} onSelect={onSelectNode} />
        ))}
      </svg>
    </div>
  );
}
