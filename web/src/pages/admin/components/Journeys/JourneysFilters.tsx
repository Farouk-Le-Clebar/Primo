import type { AnalyticsFilters, AnalyticsGraph } from "../../../../types/analytics";
import { labelFor } from "./journeyFormat";

type JourneysFiltersProps = {
  filters: AnalyticsFilters;
  graph: AnalyticsGraph | undefined;
  onChange: (filters: AnalyticsFilters) => void;
};

type SelectOption = { value: string; label: string };

const SELECT_CLASS =
  "rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-900 shadow-sm dark:border-white/10 dark:bg-[#171717] dark:text-white";

const DEVICES: SelectOption[] = [{ value: "desktop", label: "Ordinateur" }, { value: "mobile", label: "Mobile" }, { value: "tablet", label: "Tablette" }];
const VISITORS: SelectOption[] = [{ value: "new", label: "Nouveaux visiteurs" }, { value: "returning", label: "Visiteurs récurrents" }];
const IDENTITIES: SelectOption[] = [{ value: "identified", label: "Identifiés" }, { value: "anonymous", label: "Anonymes" }];

const featureOptions = (graph: AnalyticsGraph | undefined, current: string | undefined): SelectOption[] => {
  const keys = new Set<string>(current ? [current] : []);
  graph?.nodes.forEach((node) => keys.add(node.node));
  graph?.edges.forEach((edge) => edge.choice && !edge.choice.startsWith("nav:") && keys.add(edge.choice));
  return [...keys].sort().map((key) => ({ value: key, label: labelFor(key) }));
};

export default function JourneysFilters({ filters, graph, onChange }: JourneysFiltersProps) {
  const filter = (label: string, key: keyof AnalyticsFilters, allLabel: string, options: SelectOption[]) => (
    <select
      aria-label={label}
      className={SELECT_CLASS}
      value={filters[key] ?? ""}
      onChange={(event) => onChange({ ...filters, [key]: event.target.value || undefined })}
    >
      <option value="">{allLabel}</option>
      {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  );

  return (
    <div className="flex flex-wrap items-center gap-2">
      {filter("Filtrer par appareil", "device", "Tous les appareils", DEVICES)}
      {filter("Filtrer par type de visiteur", "visitor", "Tous les visiteurs", VISITORS)}
      {filter("Filtrer par identification", "identity", "Identifiés et anonymes", IDENTITIES)}
      {filter("Sessions passées par", "feature", "Toutes les sessions", featureOptions(graph, filters.feature))}
    </div>
  );
}
