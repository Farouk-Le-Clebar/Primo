import axios from "axios";
import type {
  AnalyticsFunnel, AnalyticsGraph, AnalyticsNodeDetail, AnalyticsOverview, AnalyticsRange, AnalyticsSessionRecord,
} from "../types/analytics";

const apiUrl = window?._env_?.API_URL;

const authHeaders = (): { Authorization: string } => ({ Authorization: `Bearer ${localStorage.getItem("token")}` });

export const getAnalyticsOverview = async (range: AnalyticsRange): Promise<AnalyticsOverview> => {
  const response = await axios.get(`${apiUrl}/analytics/overview`, { headers: authHeaders(), params: range });
  return response.data;
};

export const getAnalyticsGraph = async (range: AnalyticsRange): Promise<AnalyticsGraph> => {
  const response = await axios.get(`${apiUrl}/analytics/graph`, { headers: authHeaders(), params: range });
  return response.data;
};

export const getAnalyticsNode = async (node: string, range: AnalyticsRange): Promise<AnalyticsNodeDetail> => {
  const response = await axios.get(`${apiUrl}/analytics/nodes/${encodeURIComponent(node)}`, { headers: authHeaders(), params: range });
  return response.data;
};

export const getAnalyticsFunnel = async (steps: string[], range: AnalyticsRange): Promise<AnalyticsFunnel> => {
  const response = await axios.get(`${apiUrl}/analytics/funnel`, { headers: authHeaders(), params: { ...range, steps: steps.join(",") } });
  return response.data;
};

export const getAnalyticsSession = async (sessionId: string): Promise<AnalyticsSessionRecord> => {
  const response = await axios.get(`${apiUrl}/analytics/sessions/${sessionId}`, { headers: authHeaders() });
  return response.data;
};

export const getUserAnalyticsSessions = async (userId: string): Promise<AnalyticsSessionRecord[]> => {
  const response = await axios.get(`${apiUrl}/analytics/users/${userId}/sessions`, { headers: authHeaders() });
  return response.data;
};
