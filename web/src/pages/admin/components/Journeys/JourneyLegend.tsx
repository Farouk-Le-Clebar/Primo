export default function JourneyLegend() {
  return (
    <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-gray-200 px-5 py-3 text-[11px] text-gray-500 dark:border-white/10 dark:text-gray-400">
      <li className="flex items-center gap-2">
        <svg width="28" height="8" aria-hidden="true"><line x1="0" y1="4" x2="28" y2="4" strokeWidth="3" className="stroke-emerald-500" /></svg>
        Progression vers un nouvel écran
      </li>
      <li className="flex items-center gap-2">
        <svg width="28" height="8" aria-hidden="true"><line x1="0" y1="4" x2="28" y2="4" strokeWidth="3" strokeDasharray="6 4" className="stroke-amber-400" /></svg>
        Retour vers un écran déjà vu
      </li>
      <li className="flex items-center gap-2">
        <svg width="28" height="10" aria-hidden="true">
          <line x1="0" y1="5" x2="12" y2="5" strokeWidth="1.5" strokeOpacity="0.4" className="stroke-emerald-500" />
          <line x1="16" y1="5" x2="28" y2="5" strokeWidth="6" className="stroke-emerald-500" />
        </svg>
        Plus épais et plus foncé = plus de passages
      </li>
      <li className="flex items-center gap-2">
        <span className="rounded-full bg-red-50 px-1.5 py-px font-medium text-red-600 dark:bg-red-500/15 dark:text-red-400">40 %</span>
        Part des visites qui terminent la session
      </li>
      <li className="flex items-center gap-2">
        <span className="rounded-full bg-amber-50 px-1.5 py-px font-medium text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">⚠ 3</span>
        Frictions : erreurs, recherches vides, clics répétés
      </li>
      <li>« actions » : clics sans changer d’écran</li>
    </ul>
  );
}
