"use client";

import { useAirspaceStore } from "@/store/useAirspaceStore";

export default function AltitudeLegend() {
  const { filters, setFilters } = useAirspaceStore();

  const BANDS = [
    { label: "Ground", color: "#e08a3c", filter: () => setFilters({ status: "ground" }) },
    { label: "Below 10k ft", color: "#52c08a", filter: () => setFilters({ minAltitudeFt: 0, maxAltitudeFt: 10000, status: "airborne" }) },
    { label: "10k to 25k", color: "#4da3d9", filter: () => setFilters({ minAltitudeFt: 10000, maxAltitudeFt: 25000, status: "airborne" }) },
    { label: "25k to 38k", color: "rgb(var(--rgb-accent-bright))", filter: () => setFilters({ minAltitudeFt: 25000, maxAltitudeFt: 38000, status: "airborne" }) },
    { label: "Above 38k ft", color: "#b77bc9", filter: () => setFilters({ minAltitudeFt: 38000, maxAltitudeFt: 55000, status: "airborne" }) },
    { label: "Emergency 7700", color: "#ff5a5f", filter: () => setFilters({ emergencyOnly: !filters.emergencyOnly }) },
  ];

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 hidden sm:flex items-stretch overflow-hidden rounded-[2px] border border-atc-text/30 bg-atc-surface text-[11px] text-atc-text divide-x divide-atc-text/15">
      <span className="flex items-center px-3 py-1.5 font-semibold text-atc-muted">Altitude band</span>
      {BANDS.map((b) => (
        <button
          key={b.label}
          onClick={b.filter}
          className="flex items-center gap-1.5 px-2.5 py-1.5 transition-colors hover:bg-atc-surface-hover"
          title={`Filter to ${b.label}`}
        >
          <span
            className="h-2.5 w-2.5 shrink-0 border border-atc-text/25"
            style={{ backgroundColor: b.color }}
          />
          <span className="whitespace-nowrap">{b.label}</span>
        </button>
      ))}
    </div>
  );
}
