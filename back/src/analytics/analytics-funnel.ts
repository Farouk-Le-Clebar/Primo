import { AnalyticsFunnel, AnalyticsFunnelRow } from './analytics.types';

const matchKey = (key: string, value: string | null): boolean => {
  if (value === null) return false;
  if (!key.endsWith('.*')) return value === key;
  const prefix = key.slice(0, -2);
  return value === prefix || value.startsWith(`${prefix}.`);
};

const matchedAt = (key: string, row: AnalyticsFunnelRow): Date | null => {
  if (matchKey(key, row.node)) return row.enteredAt;
  if (matchKey(key, row.choice)) return row.decidedAt ?? row.enteredAt;
  return null;
};

const median = (values: number[]): number | null => {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
};

const progressOf = (keys: string[], rows: AnalyticsFunnelRow[]): Date[] => {
  const reached: Date[] = [];
  for (const row of rows) {
    let at = matchedAt(keys[reached.length], row);
    while (at && reached.length < keys.length) {
      reached.push(at);
      at =
        reached.length < keys.length
          ? matchedAt(keys[reached.length], row)
          : null;
    }
    if (reached.length === keys.length) break;
  }
  return reached;
};

const groupBySession = (rows: AnalyticsFunnelRow[]): AnalyticsFunnelRow[][] => {
  const sessions = new Map<string, AnalyticsFunnelRow[]>();
  rows.forEach((row) =>
    sessions.set(row.sessionId, [...(sessions.get(row.sessionId) ?? []), row]),
  );
  return [...sessions.values()];
};

export const computeFunnel = (
  keys: string[],
  rows: AnalyticsFunnelRow[],
): AnalyticsFunnel => {
  const progress = groupBySession(rows).map((sessionRows) =>
    progressOf(keys, sessionRows),
  );
  return {
    totalSessions: progress.length,
    steps: keys.map((key, index) => {
      const reached = progress.filter((dates) => dates.length > index);
      const durations =
        index === 0
          ? []
          : reached.map(
              (dates) => dates[index].getTime() - dates[index - 1].getTime(),
            );
      return {
        key,
        sessions: reached.length,
        medianMsFromPrevious: median(durations),
      };
    }),
  };
};
