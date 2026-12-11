import { ChartNoAxesColumn } from "lucide-react";
import { useAnalyticsConsent } from "../../hooks/useAnalyticsConsent";

export default function AnalyticsConsentBanner() {
  const { consent, accept, refuse } = useAnalyticsConsent();

  if (consent) return null;

  return (
    <div
      role="dialog"
      aria-labelledby="analytics-consent-title"
      className="fixed bottom-4 left-4 right-4 z-[2000] mx-auto max-w-md rounded-2xl border border-gray-200 bg-white p-4 shadow-2xl animate-in slide-in-from-bottom-6 dark:border-[#262626] dark:bg-[#171717] md:left-6 md:right-auto"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-emerald-50 dark:bg-emerald-500/10">
          <ChartNoAxesColumn className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div className="flex flex-col gap-1">
          <h2 id="analytics-consent-title" className="text-sm font-medium text-gray-900 dark:text-white">
            Aidez-nous à améliorer Primo
          </h2>
          <p className="text-xs leading-relaxed text-gray-500 dark:text-gray-400">
            Nous mesurons les écrans consultés et les actions réalisées pour comprendre l’usage de la plateforme.
            En acceptant, votre parcours est rattaché à votre compte. En refusant, il est enregistré sans lien avec votre compte.
          </p>
        </div>
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <button
          onClick={refuse}
          className="cursor-pointer rounded-lg px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5"
        >
          Refuser
        </button>
        <button
          onClick={accept}
          className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
        >
          Accepter
        </button>
      </div>
    </div>
  );
}
