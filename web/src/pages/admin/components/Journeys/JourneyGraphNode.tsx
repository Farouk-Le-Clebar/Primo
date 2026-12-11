import { NODE_HEIGHT, NODE_WIDTH, type PositionedNode } from "./journeyLayout";
import { formatPercent, labelFor } from "./journeyFormat";

const PILL_WIDTH = 38;

type JourneyGraphNodeProps = {
  node: PositionedNode;
  selected: boolean;
  onSelect: (node: string) => void;
};

export default function JourneyGraphNode({ node, selected, onSelect }: JourneyGraphNodeProps) {
  const label = labelFor(node.node);

  return (
    <g
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`${label} : ${node.visits} visites`}
      transform={`translate(${node.x} ${node.y})`}
      onClick={() => onSelect(node.node)}
      onKeyDown={(event) => event.key === "Enter" && onSelect(node.node)}
      className="cursor-pointer focus:outline-none"
    >
      <rect
        width={NODE_WIDTH}
        height={NODE_HEIGHT}
        rx={12}
        className={`transition-colors ${selected ? "fill-emerald-50 stroke-emerald-500 dark:fill-emerald-500/10" : "fill-white stroke-gray-200 hover:stroke-gray-400 dark:fill-[#171717] dark:stroke-white/15"}`}
        strokeWidth={selected ? 2 : 1}
      />
      <text x={12} y={22} className="fill-gray-900 text-[12px] font-medium dark:fill-white">
        {label.length > 24 ? `${label.slice(0, 23)}…` : label}
      </text>
      <text x={12} y={39} className="fill-gray-500 text-[11px] tabular-nums dark:fill-gray-400">
        {node.visits} visites{node.actions > 0 ? ` · ${node.actions} actions` : ""}
      </text>
      {node.frictions > 0 && (
        <g transform="translate(12 47)">
          <rect width={PILL_WIDTH} height={16} rx={8} className="fill-amber-50 dark:fill-amber-500/15" />
          <text x={PILL_WIDTH / 2} y={12} textAnchor="middle" className="fill-amber-600 text-[10px] font-medium tabular-nums dark:fill-amber-400">
            ⚠ {node.frictions}
          </text>
          <title>{`${node.frictions} frictions sur cet écran`}</title>
        </g>
      )}
      {node.exits > 0 && (
        <g transform={`translate(${node.frictions > 0 ? 12 + PILL_WIDTH + 6 : 12} 47)`}>
          <rect width={PILL_WIDTH} height={16} rx={8} className="fill-red-50 dark:fill-red-500/15" />
          <text x={PILL_WIDTH / 2} y={12} textAnchor="middle" className="fill-red-600 text-[10px] font-medium tabular-nums dark:fill-red-400">
            {formatPercent(node.exits, node.visits)}
          </text>
          <title>{`${node.exits} sorties depuis cet écran`}</title>
        </g>
      )}
    </g>
  );
}
