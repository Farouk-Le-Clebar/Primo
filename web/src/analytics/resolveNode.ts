import type { AnalyticsContext, ResolvedNode } from "./analyticsTypes";

const PROJECT_TAB = /^\/projects\/([^/]+)\/([^/]+)/;
const DEFAULT_PARCEL_TAB = "synthese";

const toTrackKey = (value: string): string => value.toLowerCase().replace(/[^a-z0-9_.:-]/g, "_").slice(0, 64);

const parcelContext = (params: URLSearchParams): AnalyticsContext => ({
  lng: Number(params.get("coo_x")),
  lat: Number(params.get("coo_y")),
});

const resolveMapNode = (params: URLSearchParams): ResolvedNode => {
  if (!params.has("coo_x")) return { node: "map", context: {} };
  if (params.get("vue") === "detail")
    return { node: toTrackKey(`parcel.dashboard.${params.get("onglet") ?? DEFAULT_PARCEL_TAB}`), context: parcelContext(params) };
  return { node: "parcel.preview", context: parcelContext(params) };
};

export const resolveNode = (pathname: string, search: string): ResolvedNode => {
  if (pathname === "/") return resolveMapNode(new URLSearchParams(search));
  const projectTab = PROJECT_TAB.exec(pathname);
  if (projectTab) return { node: toTrackKey(`project.${projectTab[2]}`), context: { projectId: projectTab[1] } };
  if (pathname.startsWith("/admin")) return { node: "admin", context: {} };
  if (pathname === "/projects") return { node: "projects.list", context: {} };
  const node = pathname.split("/").filter(Boolean).join(".");
  return { node: toTrackKey(node || "map"), context: {} };
};
