import { MAX_OFFERED, TRACK_ATTRIBUTE } from "./analyticsConfig";

const isVisible = (element: Element): boolean => element.getClientRects().length > 0;

export const scanVisibleOffers = (known: string[]): string[] => {
  const offers = new Set(known);
  document.querySelectorAll(`[${TRACK_ATTRIBUTE}]`).forEach((element) => {
    const key = element.getAttribute(TRACK_ATTRIBUTE);
    if (key && isVisible(element)) offers.add(key);
  });
  return [...offers].slice(0, MAX_OFFERED);
};

export const findTrackedKey = (target: EventTarget | null): string | null =>
  target instanceof Element ? target.closest(`[${TRACK_ATTRIBUTE}]`)?.getAttribute(TRACK_ATTRIBUTE) ?? null : null;
