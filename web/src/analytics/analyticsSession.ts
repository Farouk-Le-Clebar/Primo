import { SESSION_IDLE_MS } from "./analyticsConfig";

const SESSION_KEY = "primo-analytics-session";
const VISITOR_KEY = "primo-analytics-visitor";

type StoredSession = { id: string; seq: number; lastActivity: number; returning: boolean };

const readSession = (): StoredSession | null => {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as StoredSession) : null;
  } catch {
    return null;
  }
};

const isExpired = (session: StoredSession | null, now: number): boolean =>
  !session || now - session.lastActivity > SESSION_IDLE_MS;

const startSession = (now: number): StoredSession => {
  const returning = localStorage.getItem(VISITOR_KEY) !== null;
  localStorage.setItem(VISITOR_KEY, String(now));
  return { id: crypto.randomUUID(), seq: 0, lastActivity: now, returning };
};

export const claimSequence = (): { sessionId: string; seq: number } => {
  const now = Date.now();
  const stored = readSession();
  const session: StoredSession = isExpired(stored, now) || !stored
    ? startSession(now)
    : { ...stored, seq: stored.seq + 1, lastActivity: now };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { sessionId: session.id, seq: session.seq };
};

export const touchSession = (): void => {
  const stored = readSession();
  if (stored) sessionStorage.setItem(SESSION_KEY, JSON.stringify({ ...stored, lastActivity: Date.now() }));
};

export const currentSessionId = (): string | null => readSession()?.id ?? null;

export const isReturningSession = (sessionId: string): boolean => {
  const stored = readSession();
  return stored?.id === sessionId && stored.returning;
};

export const isSessionIdle = (since: number): boolean => Date.now() - since > SESSION_IDLE_MS;
