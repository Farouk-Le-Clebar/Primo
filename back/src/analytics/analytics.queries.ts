import { STEP_SCOPE, sessionScope } from './analytics.scope';

export const SLOW_DECISION_SECONDS = 60;

export const GRAPH_EDGES_SQL = `
  WITH ordered AS (
    SELECT s.node, s.choice, s."sessionId", s."enteredAt", s."decidedAt",
      LEAD(s.node) OVER (PARTITION BY s."sessionId" ORDER BY s.seq) AS next_node
    FROM analytics_steps s WHERE ${STEP_SCOPE}
  )
  SELECT node AS source, COALESCE(next_node, $7) AS target, choice,
    COUNT(*)::int AS count, COUNT(DISTINCT "sessionId")::int AS sessions,
    (AVG(EXTRACT(EPOCH FROM ("decidedAt" - "enteredAt"))) * 1000)::int AS "avgDecisionMs"
  FROM ordered GROUP BY 1, 2, 3 ORDER BY count DESC`;

export const GRAPH_NODES_SQL = `
  WITH ordered AS (
    SELECT s.node, s."sessionId", s."enteredAt", jsonb_array_length(s.frictions) AS friction_count,
      LEAD(s."enteredAt") OVER (PARTITION BY s."sessionId" ORDER BY s.seq) AS next_at,
      LEAD(s.node) OVER (PARTITION BY s."sessionId" ORDER BY s.seq) AS next_node
    FROM analytics_steps s WHERE ${STEP_SCOPE}
  )
  SELECT node, COUNT(*)::int AS visits, COUNT(DISTINCT "sessionId")::int AS sessions,
    COUNT(*) FILTER (WHERE next_node IS NULL)::int AS exits,
    COALESCE(SUM(friction_count), 0)::int AS frictions,
    (AVG(EXTRACT(EPOCH FROM (next_at - "enteredAt"))) * 1000)::int AS "avgDwellMs"
  FROM ordered GROUP BY node ORDER BY visits DESC`;

export const NODE_OPTIONS_SQL = `
  SELECT o.option, COUNT(*)::int AS offered,
    COUNT(*) FILTER (WHERE s.choice = o.option)::int AS chosen
  FROM analytics_steps s CROSS JOIN LATERAL unnest(s.offered) AS o(option)
  WHERE s.node = $7 AND ${STEP_SCOPE}
  GROUP BY o.option ORDER BY chosen DESC, offered DESC`;

export const NODE_CHOICES_SQL = `
  SELECT COALESCE(s.choice, $8) AS choice, COUNT(*)::int AS count
  FROM analytics_steps s WHERE s.node = $7 AND ${STEP_SCOPE}
  GROUP BY 1 ORDER BY count DESC`;

export const NODE_FRICTIONS_SQL = `
  SELECT f->>'kind' AS kind, COUNT(*)::int AS count
  FROM analytics_steps s CROSS JOIN LATERAL jsonb_array_elements(s.frictions) AS f
  WHERE s.node = $7 AND ${STEP_SCOPE} GROUP BY 1
  UNION ALL
  SELECT 'slow_decision', COUNT(*)::int FROM analytics_steps s
  WHERE s.node = $7 AND ${STEP_SCOPE}
    AND s."decidedAt" - s."enteredAt" > make_interval(secs => ${SLOW_DECISION_SECONDS})
  HAVING COUNT(*) > 0
  ORDER BY count DESC`;

export const FRICTION_HOTSPOTS_SQL = `
  SELECT s.node, f->>'kind' AS kind, COUNT(*)::int AS count
  FROM analytics_steps s CROSS JOIN LATERAL jsonb_array_elements(s.frictions) AS f
  WHERE ${STEP_SCOPE} GROUP BY 1, 2 ORDER BY count DESC LIMIT 8`;

export const OVERVIEW_SQL = `
  SELECT COUNT(*)::int AS sessions,
    COUNT(*) FILTER (WHERE NOT a.anonymous)::int AS "identifiedSessions",
    COUNT(DISTINCT a."userId")::int AS users,
    (AVG(EXTRACT(EPOCH FROM (a."lastSeenAt" - a."startedAt"))) * 1000)::int AS "avgSessionMs",
    (SELECT AVG(c)::float FROM (
      SELECT COUNT(*) AS c FROM analytics_steps s WHERE ${STEP_SCOPE} GROUP BY s."sessionId"
    ) per_session) AS "avgStepsPerSession"
  FROM analytics_sessions a WHERE a."startedAt" BETWEEN $1 AND $2 AND ${sessionScope('a.id')}`;

export const TOP_EXITS_SQL = `
  SELECT node, COUNT(*)::int AS count FROM (
    SELECT DISTINCT ON (s."sessionId") s.node
    FROM analytics_steps s WHERE ${STEP_SCOPE}
    ORDER BY s."sessionId", s.seq DESC
  ) last_steps GROUP BY node ORDER BY count DESC LIMIT 5`;

export const FUNNEL_STEPS_SQL = `
  SELECT s."sessionId", s.node, s.choice, s."enteredAt", s."decidedAt"
  FROM analytics_steps s WHERE ${STEP_SCOPE}
  ORDER BY s."sessionId", s.seq`;
