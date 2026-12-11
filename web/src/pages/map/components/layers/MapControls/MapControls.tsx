import { useState, useRef, useEffect } from "react";

import MapPreference from "../preference/MapPreference";
import PoiWidget from "../POI/PoiWidget";

import PlusIcon from "../../../../../assets/icons/map/PlusIcon.svg?react";
import MinusIcon from "../../../../../assets/icons/map/MinusIcon.svg?react";
import LayersIcon from "../../../../../assets/icons/map/LayerIcon.svg?react";
import LocateIcon from "../../../../../assets/icons/map/ArrowIcon.svg?react";
import IaIcon from "../../../../../assets/icons/map/IaIcon.svg?react";
import PoiIcon from "../../../../../assets/icons/map/PoiIcon.svg?react";
import AiLayer from "../AI/AiLayer";

interface MapControlsProps {
    onZoomIn: () => void;
    onZoomOut: () => void;
    onToggleLayers?: () => void;
    onLocateUser?: () => void;
    currentMapType: "basic" | "satellite" | "basic-dark";
    onChangeMapType: (type: "basic" | "satellite" | "basic-dark") => void;
    enabledPoiTypes: string[];
    onTogglePoi: (type: string, enabled: boolean) => void;
    currentZoom: number;
    minZoomForPois: number;
    addressProjectId: string;
    onAddressProjectChange: (projectId: string) => void;
}

export default function MapControls({
    onZoomIn,
    onZoomOut,
    onLocateUser,
    currentMapType,
    onChangeMapType,
    enabledPoiTypes,
    onTogglePoi,
    currentZoom,
    minZoomForPois,
    addressProjectId,
    onAddressProjectChange
}: MapControlsProps) {
    const [isPreferenceOpen, setIsPreferenceOpen] = useState(false);
    const [isPoiOpen, setIsPoiOpen] = useState(false);
    const [isAiOpen, setIsAiOpen] = useState(false);

    const preferenceRef = useRef<HTMLDivElement>(null);
    const poiRef = useRef<HTMLDivElement>(null);
    const aiRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            if (target instanceof Element && target.closest("#headlessui-portal-root")) return;

            if (preferenceRef.current && !preferenceRef.current.contains(target)) {
                setIsPreferenceOpen(false);
            }
            if (poiRef.current && !poiRef.current.contains(target)) {
                setIsPoiOpen(false);
            }
            if (aiRef.current && !aiRef.current.contains(target)) {
                setIsAiOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const toggleMenu = (menuToToggle: "preference" | "poi" | "ai") => {
        setIsPreferenceOpen(menuToToggle === "preference" ? !isPreferenceOpen : false);
        setIsPoiOpen(menuToToggle === "poi" ? !isPoiOpen : false);
        setIsAiOpen(menuToToggle === "ai" ? !isAiOpen : false);
    };

    return (
        <div className="absolute top-4 right-3 pointer-events-auto flex flex-col gap-2 items-end z-[1002] sm:top-6 sm:right-6">

            <div className="flex flex-col rounded-xl shadow-md glass border border-black/5 dark:border-white/10 overflow-hidden text-gray-600 dark:text-gray-300">
                <button
                    type="button"
                    data-track="map.zoom_in"
                    onClick={onZoomIn}
                    className="h-10 w-10 text-xl font-medium flex items-center justify-center hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                    <PlusIcon className="w-4.5 h-4.5 stroke-current" />
                </button>
                <div className="w-full h-px bg-black/5 dark:bg-white/10" />
                <button
                    type="button"
                    data-track="map.zoom_out"
                    onClick={onZoomOut}
                    className="h-10 w-10 text-xl font-medium flex items-center justify-center hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                    <MinusIcon className="w-4.5 h-4.5 stroke-current" />
                </button>
            </div>

            <div ref={preferenceRef} data-tour="map-layers" className="relative flex items-center">
                <div className="absolute right-full mr-3 top-0">
                    <MapPreference
                        isOpen={isPreferenceOpen}
                        currentMapType={currentMapType}
                        onChangeMapType={onChangeMapType}
                    />
                </div>

                <div className="flex flex-col rounded-xl shadow-md glass border border-black/5 dark:border-white/10 overflow-hidden text-gray-600 dark:text-gray-300">
                    <button
                        type="button"
                        data-track="map.menu.style"
                        onClick={() => toggleMenu("preference")}
                        className={`h-10 w-10 flex items-center justify-center transition-colors cursor-pointer ${isPreferenceOpen ? "glass-selected text-emerald-600 dark:text-emerald-400" : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                            }`}
                    >
                        <LayersIcon className="w-4.5 h-4.5 stroke-current" />
                    </button>

                    <div className="w-full h-px bg-black/5 dark:bg-white/10" />

                    <button
                        type="button"
                        data-track="map.locate"
                        onClick={onLocateUser}
                        className="h-10 w-10 flex items-center justify-center hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                    >
                        <LocateIcon className="w-4.5 h-4.5 stroke-current" />
                    </button>
                </div>
            </div>

            <div ref={aiRef} data-tour="map-ai" className="relative flex items-center">
                <div className="absolute right-full mr-3 top-0">
                    <div className={`transition-all duration-300 origin-right ${isAiOpen ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-95 pointer-events-none"
                        }`}>
                    </div>
                </div>

                <div className="rounded-xl shadow-md glass border border-black/5 dark:border-white/10 overflow-hidden text-gray-600 dark:text-gray-300">
                    <button
                        type="button"
                        data-track="map.menu.ai"
                        onClick={() => toggleMenu("ai")}
                        className={`h-10 w-10 flex items-center justify-center transition-colors cursor-pointer ${isAiOpen ? "glass-selected text-emerald-600 dark:text-emerald-400" : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"}`}
                    >
                        <IaIcon className="w-4.5 h-4.5 stroke-current" />
                    </button>
                </div>

                <div className="absolute top-12 right-0 z-50">
                    <AiLayer
                        isOpen={isAiOpen}
                        onClose={() => setIsAiOpen(false)}
                    />
                </div>
            </div>

            <div ref={poiRef} data-tour="map-poi" className="relative flex items-center">
                <div className="absolute right-full mr-3 top-0">
                    <div className={`transition-all duration-300 origin-right ${isPoiOpen ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-95 pointer-events-none"
                        }`}>
                        {isPoiOpen && (
                            <PoiWidget
                                enabledPoiTypes={enabledPoiTypes}
                                onTogglePoi={onTogglePoi}
                                currentZoom={currentZoom}
                                minZoomForPois={minZoomForPois}
                                addressProjectId={addressProjectId}
                                onAddressProjectChange={onAddressProjectChange}
                            />
                        )}
                    </div>
                </div>

                <div className="rounded-xl shadow-md glass border border-black/5 dark:border-white/10 overflow-hidden text-gray-600 dark:text-gray-300">
                    <button
                        type="button"
                        data-track="map.menu.poi"
                        onClick={() => toggleMenu("poi")}
                        className={`h-10 w-10 flex items-center justify-center transition-colors cursor-pointer ${isPoiOpen ? "glass-selected text-emerald-600 dark:text-emerald-400" : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"}`}
                    >
                        <PoiIcon className="w-4.5 h-4.5 stroke-current" />
                    </button>
                </div>
            </div>

        </div>
    );
}