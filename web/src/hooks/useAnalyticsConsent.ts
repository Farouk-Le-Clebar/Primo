import { useCallback, useEffect, useState } from "react";
import { CONSENT_EVENT, readConsent, writeConsent, type AnalyticsConsent } from "../analytics/analyticsConsent";

export function useAnalyticsConsent() {
  const [consent, setConsent] = useState<AnalyticsConsent | null>(readConsent);

  useEffect(() => {
    const sync = (): void => setConsent(readConsent());
    window.addEventListener(CONSENT_EVENT, sync);
    return () => window.removeEventListener(CONSENT_EVENT, sync);
  }, []);

  const accept = useCallback(() => writeConsent("granted"), []);
  const refuse = useCallback(() => writeConsent("denied"), []);

  return { consent, accept, refuse };
}
