"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { useAirspaceStore } from "@/store/useAirspaceStore";
import { AIRSPACE_REGIONS } from "@/lib/regions";
import { RefreshCw, Search, X } from "lucide-react";

interface Props {
  onRefresh: () => void;
  onToggleFilters: () => void;
  onToggleTable: () => void;
  onToggleAlerts: () => void;
  onReplayIntro?: () => void;
  isFilterOpen?: boolean;
  isTableOpen?: boolean;
}

export default function Navbar({
  onRefresh,
  onToggleFilters,
  onToggleTable,
  onToggleAlerts,
  onReplayIntro,
  isFilterOpen,
  isTableOpen,
}: Props) {
  const {
    currentRegion,
    setRegion,
    customBbox,
    setCustomBbox,
    connectionState,
    aircraftMap,
    pollCountdown,
    isOfflineMode,
    toggleOfflineMode,
    deadReckoningEnabled,
    toggleDeadReckoning,
    showTrails,
    toggleShowTrails,
    unreadAlertCount,
    setSelectedAircraft,
  } = useAirspaceStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const totalAircraft = Object.keys(aircraftMap).length;
  const updateAge = Math.max(0, 10 - pollCountdown);

  // Search Results for Autocomplete Dropdown
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return Object.values(aircraftMap)
      .filter((ac) => {
        return (
          ac.callsign.toLowerCase().includes(q) ||
          ac.icao24.toLowerCase().includes(q) ||
          ac.originCountry.toLowerCase().includes(q)
        );
      })
      .slice(0, 8);
  }, [aircraftMap, searchQuery]);

  // Global Keyboard Shortcuts (/ to search, Esc to close)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setIsSearchFocused(false);
        setSearchQuery("");
        searchInputRef.current?.blur();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const getStatusText = () => {
    if (isOfflineMode || connectionState === "fallback") return "Simulated dataset";
    if (connectionState === "rate_limited") return "Rate-limited (cooldown)";
    if (connectionState === "cached") return "Cached • " + updateAge + "s ago";
    if (connectionState === "error") return "Connection degraded";
    return "Updated " + updateAge + "s ago";
  };

  return (
    <header className="h-12 w-full bg-[#f8f5ee] border-b-2 border-[#0b2545] px-4 flex items-center justify-between z-30 select-none">
      {/* Left: Brand, Region Selector, Live Count */}
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden
            className="grid h-6 w-7 place-items-center border-2 border-[#0b2545] font-mono text-[10px] font-bold leading-none"
          >
            SW
          </span>
          <span className="text-sm font-bold tracking-[-0.01em] text-[#0b2545]">SkyWatch ATC</span>
        </span>

        <span className="h-4 w-px bg-[#c9c3b4] hidden sm:block" />

        {/* Region Selector */}
        <select
          value={customBbox ? "custom" : currentRegion.id}
          onChange={(e) => {
            if (e.target.value === "custom") return;
            const selected = AIRSPACE_REGIONS.find((r) => r.id === e.target.value);
            if (selected) {
              setCustomBbox(null);
              setRegion(selected);
            }
          }}
          className="bg-[#f8f5ee] border border-[#c9c3b4] hover:border-[#9a9382] text-xs text-[#0b2545] py-1 px-2 rounded-[2px] focus:outline-none cursor-pointer transition-colors"
        >
          {customBbox && (
            <option value="custom" className="bg-[#f8f5ee] text-[#a8660f]">
              🌐 Live Viewport (Custom)
            </option>
          )}
          {AIRSPACE_REGIONS.map((region) => (
            <option key={region.id} value={region.id} className="bg-[#f8f5ee] text-[#0b2545]">
              {region.name}
            </option>
          ))}
        </select>

        {/* Tracked Count with Colorful Live Pulse */}
        <div className="flex items-center gap-1.5 text-xs text-[#55657a] hidden md:flex">
          <span className="w-2 h-2 rounded-full bg-[#1f7a4d]" />
          <span>
            <strong className="text-[#1f7a4d] font-mono tabular-nums font-bold">
              {totalAircraft.toLocaleString()}
            </strong>{" "}
            airborne
          </span>
        </div>

        {/* Status text */}
        <span className="text-[11px] text-[#55657a] hidden xl:inline border-l border-[#c9c3b4] pl-3">
          {getStatusText()}
        </span>
      </div>

      {/* Center: Quick Flight Search Input with Autocomplete */}
      <div className="relative max-w-xs w-full mx-2 hidden sm:block">
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-[#55657a] absolute left-2.5 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search flights... (Press '/')"
            value={searchQuery}
            onFocus={() => setIsSearchFocused(true)}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#f8f5ee] border border-[#c9c3b4] focus:border-[#1d6fa3] rounded-[2px] pl-8 pr-7 py-1 text-xs text-[#0b2545] placeholder-[#7c8590] focus:outline-none transition-colors"
          />
          {searchQuery ? (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2 text-[#55657a] hover:text-[#0b2545]"
            >
              <X className="w-3 h-3" />
            </button>
          ) : (
            <span className="absolute right-2 text-[10px] text-[#7c8590] font-mono border border-[#c9c3b4] px-1 rounded-[2px] pointer-events-none">
              /
            </span>
          )}
        </div>

        {/* Instant Autocomplete Dropdown */}
        {isSearchFocused && searchResults.length > 0 && (
          <div className="absolute top-9 left-0 right-0 bg-[#f8f5ee] border border-[#c9c3b4] rounded-[2px]  z-50 overflow-hidden divide-y divide-[#c9c3b4]/60">
            {searchResults.map((ac) => (
              <div
                key={ac.icao24}
                onMouseDown={() => {
                  setSelectedAircraft(ac.icao24);
                  setIsSearchFocused(false);
                  setSearchQuery("");
                }}
                className="px-3 py-2 hover:bg-[#e7e2d6] cursor-pointer flex items-center justify-between text-xs transition-colors"
              >
                <div>
                  <div className="font-mono font-semibold text-[#0b2545]">{ac.callsign}</div>
                  <div className="text-[10px] text-[#55657a]">{ac.originCountry} • {ac.icao24.toUpperCase()}</div>
                </div>
                <div className="text-right font-mono text-[11px] tabular-nums text-[#55657a]">
                  <div>{ac.onGround ? "Ground" : `${ac.baroAltitudeFt?.toLocaleString()} ft`}</div>
                  <div>{ac.velocityKts ? `${ac.velocityKts} kts` : ""}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right: Functional text buttons & controls */}
      <div className="flex items-center gap-1.5 text-xs">
        <button
          onClick={onToggleFilters}
          className={`px-2.5 py-1 rounded-[2px] transition-colors ${
            isFilterOpen
              ? "bg-[#efeadf] text-[#a8660f] font-medium border border-[#9a9382]"
              : "text-[#55657a] hover:text-[#0b2545] hover:bg-[#efeadf]"
          }`}
        >
          Filters
        </button>

        <button
          onClick={onToggleTable}
          className={`px-2.5 py-1 rounded-[2px] transition-colors ${
            isTableOpen
              ? "bg-[#efeadf] text-[#a8660f] font-medium border border-[#9a9382]"
              : "text-[#55657a] hover:text-[#0b2545] hover:bg-[#efeadf]"
          }`}
        >
          Roster
        </button>

        <button
          onClick={onToggleAlerts}
          className="px-2.5 py-1 rounded-[2px] text-[#55657a] hover:text-[#0b2545] hover:bg-[#efeadf] transition-colors relative flex items-center gap-1.5"
        >
          <span>Alerts</span>
          {unreadAlertCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-[2px] bg-[#c53030] text-white text-[10px] font-mono tabular-nums font-bold">
              {unreadAlertCount}
            </span>
          )}
        </button>

        <span className="h-3.5 w-px bg-[#c9c3b4] mx-1 hidden sm:block" />

        {/* Dead Reckoning Toggle */}
        <button
          onClick={toggleDeadReckoning}
          className={`px-2 py-1 rounded-[2px] text-[11px] font-mono transition-colors hidden md:block ${
            deadReckoningEnabled
              ? "text-[#a8660f] hover:bg-[#efeadf]"
              : "text-[#55657a] hover:text-[#0b2545] hover:bg-[#efeadf]"
          }`}
          title="Toggle 1Hz Dead Reckoning Motion Extrapolation"
        >
          DR: {deadReckoningEnabled ? "On" : "Off"}
        </button>

        {/* Trails Toggle */}
        <button
          onClick={toggleShowTrails}
          className={`px-2 py-1 rounded-[2px] text-[11px] font-mono transition-colors hidden md:block ${
            showTrails
              ? "text-[#a8660f] hover:bg-[#efeadf]"
              : "text-[#55657a] hover:text-[#0b2545] hover:bg-[#efeadf]"
          }`}
          title="Toggle Flight Path Trails"
        >
          Trails: {showTrails ? "On" : "Off"}
        </button>

        {/* Simulation Toggle */}
        <button
          onClick={toggleOfflineMode}
          className={`px-2 py-1 rounded-[2px] text-[11px] font-mono transition-colors ${
            isOfflineMode
              ? "text-[#a8660f] bg-[#efeadf]"
              : "text-[#55657a] hover:text-[#0b2545] hover:bg-[#efeadf]"
          }`}
          title="Toggle Offline Simulation Dataset"
        >
          Sim: {isOfflineMode ? "On" : "Off"}
        </button>

        {/* Flyover Intro Replay */}
        {onReplayIntro && (
          <button
            onClick={onReplayIntro}
            title="Play cinematic jet flyover animation"
            className="px-2 py-1 rounded-[2px] text-[11px] font-sans text-[#1d6fa3] hover:bg-[#efeadf] border border-[#1d6fa3]/30 transition-colors hidden lg:flex items-center gap-1"
          >
            <span>✈ Flyover</span>
          </button>
        )}

        {/* Subtle Refresh button */}
        <button
          onClick={onRefresh}
          title="Refresh airspace data"
          className="p-1.5 rounded-[2px] text-[#55657a] hover:text-[#0b2545] hover:bg-[#efeadf] transition-colors ml-1"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
}
