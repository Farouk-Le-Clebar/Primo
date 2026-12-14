import { AnalyticsRangeDto } from './dto/analytics-filters.dto';

export type ScopeParams = [
  Date,
  Date,
  string | null,
  string | null,
  string | null,
  string | null,
];

const DEFAULT_RANGE_MS = 30 * 24 * 60 * 60 * 1000;

export const sessionScope = (column: string): string => `${column} IN (
  SELECT f.id FROM analytics_sessions f
  WHERE ($3::text IS NULL OR f."deviceType" = $3)
    AND ($4::text IS NULL OR f."isReturning" = ($4 = 'returning'))
    AND ($5::text IS NULL OR f.anonymous = ($5 = 'anonymous'))
    AND ($6::text IS NULL OR EXISTS (
      SELECT 1 FROM analytics_steps x WHERE x."sessionId" = f.id AND (x.node = $6 OR x.choice = $6)
    ))
)`;

export const STEP_SCOPE = `s."enteredAt" BETWEEN $1 AND $2 AND ${sessionScope('s."sessionId"')}`;

export const toScopeParams = (query: AnalyticsRangeDto): ScopeParams => {
  const to = query.to ? new Date(query.to) : new Date();
  const from = query.from
    ? new Date(query.from)
    : new Date(to.getTime() - DEFAULT_RANGE_MS);
  return [
    from,
    to,
    query.device ?? null,
    query.visitor ?? null,
    query.identity ?? null,
    query.feature ?? null,
  ];
};
