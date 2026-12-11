import { X } from "lucide-react";
import { labelFor } from "../journeyFormat";

type FunnelEditorProps = {
  steps: string[];
  availableKeys: string[];
  canAdd: boolean;
  onAdd: (key: string) => void;
  onRemove: (index: number) => void;
};

export default function FunnelEditor({ steps, availableKeys, canAdd, onAdd, onRemove }: FunnelEditorProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {steps.map((step, index) => (
        <span key={`${step}-${index}`} className="flex items-center gap-1 rounded-md bg-gray-100 py-0.5 pr-1 pl-2 text-xs text-gray-900 dark:bg-white/10 dark:text-white">
          <span className="tabular-nums text-gray-400">{index + 1}.</span>
          {labelFor(step)}
          <button
            onClick={() => onRemove(index)}
            aria-label={`Retirer l’étape ${labelFor(step)}`}
            className="cursor-pointer rounded p-0.5 text-gray-400 hover:bg-gray-200 hover:text-gray-900 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      {canAdd && (
        <select
          aria-label="Ajouter une étape"
          value=""
          onChange={(event) => event.target.value && onAdd(event.target.value)}
          className="rounded-md border border-dashed border-gray-300 bg-transparent px-2 py-0.5 text-xs text-gray-500 dark:border-white/20 dark:text-gray-400"
        >
          <option value="">+ Ajouter une étape</option>
          {availableKeys.map((key) => <option key={key} value={key}>{labelFor(key)}</option>)}
        </select>
      )}
    </div>
  );
}
