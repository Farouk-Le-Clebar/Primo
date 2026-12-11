import { ANALYTICS_EXIT_NODE } from "../../../../types/analytics";

const NODE_LABELS: Record<string, string> = {
  map: "Carte",
  "parcel.preview": "Aperçu parcelle",
  "parcel.dashboard": "Analyse détaillée",
  project: "Projet",
  "parcel.add_to_project": "Ajout au projet",
  "parcel.open_dashboard": "Ouvre l’analyse",
  "search.open": "Ouvre la recherche",
  "search.select_result": "Choisit un résultat",
  "nav.projects": "Onglet Projets",
  "projects.create": "Crée un projet",
  "projects.list": "Liste des projets",
  admin: "Administration",
  profile: "Profil",
  feedback: "Retours",
  onboarding: "Onboarding",
  "auth.login": "Connexion",
  "auth.register": "Inscription",
  back: "Retour arrière",
  [ANALYTICS_EXIT_NODE]: "Quitté",
};

const PREFIX_LABELS: [string, string][] = [
  ["parcel.dashboard.", "Analyse · "],
  ["project.tab.", "Onglet projet · "],
  ["project.", "Projet · "],
  ["parcel.tab.", "Onglet · "],
  ["parcel.menu.", "Menu · "],
  ["nav:", "→ "],
];

export const labelFor = (key: string): string => {
  if (key.endsWith(".*")) return `${labelFor(key.slice(0, -2))} (tout)`;
  if (NODE_LABELS[key]) return NODE_LABELS[key];
  const prefix = PREFIX_LABELS.find(([start]) => key.startsWith(start));
  if (!prefix) return key;
  const rest = key.slice(prefix[0].length);
  return `${prefix[1]}${NODE_LABELS[rest] ?? rest}`;
};

export const formatDuration = (ms: number | null): string => {
  if (ms === null || Number.isNaN(ms)) return "—";
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ${String(seconds % 60).padStart(2, "0")} s`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")}`;
};

export const formatPercent = (part: number, total: number): string =>
  total === 0 ? "0 %" : `${Math.round((part / total) * 100)} %`;
