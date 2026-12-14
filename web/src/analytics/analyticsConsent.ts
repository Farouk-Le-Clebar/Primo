const CONSENT_KEY = "primo-analytics-consent";
export const CONSENT_EVENT = "primo-analytics-consent-change";

export type AnalyticsConsent = "granted" | "denied";

export const readConsent = (): AnalyticsConsent | null => {
  const stored = localStorage.getItem(CONSENT_KEY);
  return stored === "granted" || stored === "denied" ? stored : null;
};

export const writeConsent = (consent: AnalyticsConsent): void => {
  localStorage.setItem(CONSENT_KEY, consent);
  window.dispatchEvent(new Event(CONSENT_EVENT));
};

export const hasConsent = (): boolean => readConsent() === "granted";
