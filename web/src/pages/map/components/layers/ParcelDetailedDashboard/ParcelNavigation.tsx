import { useState, useRef, useEffect } from "react";
import { ChevronDown, Search } from "lucide-react";
import { NAVIGATION } from "./navigationConfig";

type Props = { activeTab: string; setActiveTab: (tab: string) => void; onOpenSearch: () => void; };

export default function ParcelNavigation({ activeTab, setActiveTab, onOpenSearch }: Props) {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpenDropdown(null);
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenDropdown(null);
    };
    document.addEventListener("keydown", handleEscape);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <nav data-tour="parcel-nav" aria-label="Analyse de la parcelle" className="order-last flex w-full flex-wrap items-center gap-1 lg:order-none lg:w-auto bg-gray-100 dark:bg-[#262626] p-0.5 rounded-lg" ref={containerRef}>
      {NAVIGATION.map((cat) => {
        const activeItem = cat.type === "dropdown" && cat.items ? cat.items.find(i => i.id === activeTab) : null;
        const isCatActive = activeTab === cat.id || !!activeItem;

        if (cat.type === "single") {
          const Icon = cat.icon;
          return (
            <button key={cat.id} data-track={`parcel.tab.${cat.id}`} onClick={() => { setActiveTab(cat.id); setOpenDropdown(null); }} 
              className={`flex items-center gap-2 px-3 py-1 cursor-pointer rounded-md text-[12px] font-semibold transition-all ${
                activeTab === cat.id ? "bg-white dark:bg-[#171717] dark:text-white text-gray-900 shadow-sm border border-gray-200 dark:border-[#262626]" : "text-gray-500 dark:text-white hover:text-gray-700"
              }`}>
              {Icon && <Icon size={13} />} {cat.label}
            </button>
          );
        }
        return (
          <div key={cat.id} className="relative">
            <button data-track={`parcel.menu.${cat.id}`} aria-expanded={openDropdown === cat.id} onClick={() => setOpenDropdown(openDropdown === cat.id ? null : cat.id)} 
              className={`flex items-center gap-1 px-3 py-1 cursor-pointer rounded-md text-[12px] font-semibold transition-all ${
                isCatActive ? "bg-white dark:bg-[#171717] dark:text-white text-gray-900 shadow-sm border border-gray-200 dark:border-[#262626]"  : " text-gray-500 dark:text-white hover:text-gray-700 "
              }`}>
              <div className="flex items-center">
                <span>{cat.label}</span>
                {activeItem && (
                  <>
                    <div className="h-2.5 w-[1px] bg-gray-300 mx-1.5" />
                    <span className="text-blue-600">{activeItem.label}</span>
                  </>
                )}
              </div>
              <ChevronDown size={11} className={`ml-0.5 transition-transform opacity-40 ${openDropdown === cat.id ? "rotate-180" : ""}`} />
            </button>
            
            {openDropdown === cat.id && cat.items && (
              <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-[#171717] border border-gray-200 dark:border-[#262626] rounded-xl shadow-xl z-50 py-1 overflow-hidden">
                {cat.items.map((item) => (
                  <button key={item.id} data-track={`parcel.tab.${item.id}`} onClick={() => { setActiveTab(item.id); setOpenDropdown(null); }} 
                    className={`flex w-full items-center cursor-pointer gap-2 px-4 py-2.5 text-[12px] text-left ${
                      activeTab === item.id ? "bg-blue-50 text-blue-700 font-bold dark:bg-[#262626]" : "text-gray-600 dark:text-white hover:bg-gray-50 dark:hover:bg-[#262626]"
                    }`}>
                    <span className={`text-[14px] font-mono ${activeTab === item.id ? "text-blue-400" : "text-gray-300"}`}>#</span>
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}

      <div className="h-4 w-[1px] bg-gray-300 mx-0.5" />
      <button data-tour="parcel-search" data-track="parcel.search" aria-label="Rechercher dans l’analyse" onClick={onOpenSearch} className="cursor-pointer dark:text-white p-1.5 text-gray-500 hover:text-gray-900 hover:bg-white rounded-md transition-all border border-transparent hover:border-gray-200">
        <Search size={14} />
      </button>
    </nav>
  );
}