"use client";

import { useAirspaceStore } from "@/store/useAirspaceStore";
import { AIRSPACE_REGIONS } from "@/lib/regions";
import { X } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function FilterPanel({ isOpen, onClose }: Props) {
  const { filters, setFilters, resetFilters, currentRegion, setRegion } = useAirspaceStore();

  if (!isOpen) return null;

  return (
    <div className="absolute top-4 left-4 z-20 w-80 max-w-[calc(100vw-2rem)] rounded-[2px] border border-atc-text/25 border-l-[3px] border-l-[rgb(var(--rgb-info))] bg-atc-surface text-atc-text select-none text-xs">
      {/* Header */}
      <div className="px-4 py-3 border-b border-atc-border flex items-center justify-between">
        <span className="font-semibold text-sm text-atc-text">Airspace filters</span>
        <div className="flex items-center gap-2">
          <button
            onClick={resetFilters}
            className="text-[11px] text-atc-muted hover:text-atc-text transition-colors"
          >
            Reset
          </button>
          <button
            onClick={onClose}
            className="p-1 rounded-[2px] text-atc-muted hover:text-atc-text hover:bg-atc-surface-hover transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4 max-h-[calc(100vh-120px)] overflow-y-auto">
        {/* Search */}
        <div>
          <label className="text-xs text-atc-muted block mb-1">
            Callsign, ICAO, or Country
          </label>
          <input
            type="text"
            placeholder="e.g. BAW, 39DE4A, France..."
            value={filters.searchQuery}
            onChange={(e) => setFilters({ searchQuery: e.target.value })}
            className="w-full bg-atc-bg border border-atc-border focus:border-atc-info rounded-[2px] px-2.5 py-1.5 text-xs text-atc-text placeholder-atc-faint focus:outline-none"
          />
        </div>

        {/* Region Presets */}
        <div>
          <label className="text-xs text-atc-muted block mb-1">Sector region</label>
          <div className="grid grid-cols-2 gap-1.5">
            {AIRSPACE_REGIONS.map((region) => {
              const isSelected = currentRegion.id === region.id;
              return (
                <button
                  key={region.id}
                  onClick={() => setRegion(region)}
                  className={`px-2 py-1.5 rounded-[2px] border text-left text-xs transition-colors truncate ${
                    isSelected
                      ? "bg-atc-surface-hover border-atc-accent text-atc-accent font-medium"
                      : "bg-atc-bg border-atc-border text-atc-muted hover:text-atc-text hover:border-atc-faint"
                  }`}
                >
                  {region.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Status: All / Airborne / Ground */}
        <div>
          <label className="text-xs text-atc-muted block mb-1">Flight status</label>
          <div className="grid grid-cols-3 gap-1">
            {(["all", "airborne", "ground"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setFilters({ status: mode })}
                className={`py-1 rounded-[2px] border capitalize text-xs transition-colors ${
                  filters.status === mode
                    ? "bg-atc-surface-hover border-atc-accent text-atc-accent font-medium"
                    : "bg-atc-bg border-atc-border text-atc-muted hover:text-atc-text"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Maximum Altitude Slider */}
        <div className="space-y-1">
          <div className="flex justify-between items-center text-xs">
            <span className="text-atc-muted">Maximum altitude</span>
            <span className="font-mono tabular-nums text-atc-text">
              {filters.maxAltitudeFt.toLocaleString()} ft
            </span>
          </div>
          <input
            type="range"
            min={1000}
            max={50000}
            step={1000}
            value={filters.maxAltitudeFt}
            onChange={(e) => setFilters({ maxAltitudeFt: Number(e.target.value) })}
            className="w-full accent-[rgb(var(--rgb-accent))] cursor-pointer"
          />
        </div>

        {/* Maximum Ground Speed Slider */}
        <div className="space-y-1">
          <div className="flex justify-between items-center text-xs">
            <span className="text-atc-muted">Maximum ground speed</span>
            <span className="font-mono tabular-nums text-atc-text">
              {filters.maxSpeedKts} kts
            </span>
          </div>
          <input
            type="range"
            min={50}
            max={800}
            step={25}
            value={filters.maxSpeedKts}
            onChange={(e) => setFilters({ maxSpeedKts: Number(e.target.value) })}
            className="w-full accent-[rgb(var(--rgb-accent))] cursor-pointer"
          />
        </div>

        {/* Emergency Squawk Filter */}
        <div className="pt-2 border-t border-atc-border">
          <label className="flex items-center gap-2 cursor-pointer py-1">
            <input
              type="checkbox"
              checked={filters.emergencyOnly}
              onChange={(e) => setFilters({ emergencyOnly: e.target.checked })}
              className="accent-[rgb(var(--rgb-accent))] w-3.5 h-3.5 rounded-[2px]"
            />
            <span className="text-xs text-atc-text">
              Emergency squawks only (7700 / 7600 / 7500)
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
