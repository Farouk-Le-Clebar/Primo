export type FunnelPreset = { id: string; label: string; steps: string[] };

export const FUNNEL_PRESETS: FunnelPreset[] = [
  { id: "parcel", label: "Découverte d’une parcelle", steps: ["map", "parcel.preview", "parcel.dashboard.*", "parcel.add_to_project"] },
  { id: "search", label: "Recherche d’adresse", steps: ["search.open", "search.select_result", "parcel.preview", "parcel.dashboard.*"] },
  { id: "project", label: "Création de projet", steps: ["nav.projects", "projects.create", "project.*"] },
  { id: "signup", label: "Inscription", steps: ["auth.register", "onboarding", "map", "parcel.preview"] },
];

export const FRICTION_LABELS: Record<string, string> = {
  api_error: "Erreurs serveur",
  js_error: "Erreurs d’affichage",
  empty_search: "Recherches sans résultat",
  rage_click: "Clics répétés",
  slow_decision: "Hésitations (> 60 s)",
};

export const frictionLabel = (kind: string): string => FRICTION_LABELS[kind] ?? kind;
