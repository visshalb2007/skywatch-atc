"use client";

import { useAirspaceStore } from "@/store/useAirspaceStore";
import { Crosshair, X, Compass, ExternalLink } from "lucide-react";
import { FlightHistoryPoint } from "@/types/flight";

function getHeadingCompass(degrees: number | null): string {
  if (degrees === null) return "---";
  const sectors = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  const index = Math.round((degrees % 360) / 22.5) % 16;
  return sectors[index];
}

/**
 * Clean SVG Flight Profile Chart (Altitude Curve)
 */
function AltitudeProfileChart({
  history,
  currentAltFt,
}: {
  history: FlightHistoryPoint[];
  currentAltFt: number | null;
}) {
  const points = history.filter((p) => p.altitudeFeet !== null);

  if (points.length < 2) {
    return (
      <div className="h-14 w-full bg-atc-bg border border-atc-border rounded-[2px] flex items-center justify-center text-[10px] text-atc-muted">
        Recording flight altitude profile...
      </div>
    );
  }

  const alts = points.map((p) => p.altitudeFeet as number);
  const minAlt = Math.min(...alts);
  const maxAlt = Math.max(...alts, 5000);
  const altSpan = Math.max(1000, maxAlt - minAlt);

  const w = 270;
  const h = 48;
  const padTop = 6;
  const padBottom = 8;
  const graphH = h - padTop - padBottom;

  const coords = points.map((p, i) => {
    const x = Math.round((i / (points.length - 1)) * w);
    const normalizedY = ((p.altitudeFeet! - minAlt) / altSpan);
    const y = Math.round(h - padBottom - normalizedY * graphH);
    return `${x},${y}`;
  });

  const linePath = `M ${coords.join(" L ")}`;
  const areaPath = `${linePath} L ${w},${h} L 0,${h} Z`;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[10px] text-atc-muted">
        <span>Altitude profile</span>
        <span className="font-mono tabular-nums">
          {minAlt.toLocaleString()} – {maxAlt.toLocaleString()} ft
        </span>
      </div>
      <div className="w-full bg-atc-bg border border-atc-border rounded-[2px] p-1">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-12 overflow-visible">
          <defs>
            <linearGradient id="profileGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgb(var(--rgb-accent))" stopOpacity="0.25" />
              <stop offset="100%" stopColor="rgb(var(--rgb-accent))" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Subtle baseline */}
          <line x1="0" y1={h - padBottom} x2={w} y2={h - padBottom} stroke="rgb(var(--rgb-border))" strokeWidth="1" strokeDasharray="3 3" />
          {/* Area under curve */}
          <path d={areaPath} fill="url(#profileGradient)" />
          {/* Main altitude line */}
          <path d={linePath} fill="none" stroke="rgb(var(--rgb-accent))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Current position endpoint */}
          {coords.length > 0 && (
            <circle
              cx={coords[coords.length - 1].split(",")[0]}
              cy={coords[coords.length - 1].split(",")[1]}
              r="2.5"
              fill="rgb(var(--rgb-accent))"
            />
          )}
        </svg>
      </div>
    </div>
  );
}

export default function AircraftDrawer() {
  const {
    aircraftMap,
    selectedIcao24,
    setSelectedAircraft,
    isFollowingSelected,
    setIsFollowingSelected,
    unitSystem,
    setUnitSystem,
  } = useAirspaceStore();

  if (!selectedIcao24) return null;

  const aircraft = aircraftMap[selectedIcao24];
  if (!aircraft) return null;

  const lat = aircraft.deadReckonedLat ?? aircraft.latitude;
  const lon = aircraft.deadReckonedLon ?? aircraft.longitude;

  const isEmergency =
    aircraft.squawk === "7700" || aircraft.squawk === "7600" || aircraft.squawk === "7500";

  const secondsSinceReport = Math.max(
    0,
    Math.round(
      (Date.now() -
        (aircraft.timePosition
          ? aircraft.timePosition * 1000
          : aircraft.lastContact * 1000 || aircraft.lastSeenAt)) /
        1000
    )
  );

  const getVerticalRateText = () => {
    if (aircraft.onGround) return "On Ground";
    if (aircraft.verticalRateFpm === null || Math.abs(aircraft.verticalRateFpm) < 80) {
      return "0 ft/min (Level)";
    }
    const sign = aircraft.verticalRateFpm > 0 ? "+" : "";
    const direction = aircraft.verticalRateFpm > 0 ? "Climbing" : "Descending";
    return `${sign}${aircraft.verticalRateFpm.toLocaleString()} ft/min (${direction})`;
  };

  // Unit conversion helpers
  const altitudeText =
    unitSystem === "metric"
      ? aircraft.baroAltitude !== null
        ? `${aircraft.baroAltitude.toLocaleString()} m`
        : "---"
      : aircraft.baroAltitudeFt !== null
      ? `${aircraft.baroAltitudeFt.toLocaleString()} ft`
      : "---";

  const speedText =
    unitSystem === "metric"
      ? aircraft.velocityKmh !== null
        ? `${aircraft.velocityKmh} km/h`
        : "---"
      : aircraft.velocityKts !== null
      ? `${aircraft.velocityKts} kts`
      : "---";

  return (
    <aside className="absolute top-0 bottom-0 right-0 z-20 flex w-full flex-col overflow-y-auto border-l-2 border-atc-text bg-atc-surface select-none md:w-[340px] max-md:h-[65vh] max-md:top-auto max-md:border-l-0 max-md:border-t-2">
      {/* Header: Callsign, Origin, ICAO */}
      <div className="p-4 border-b border-atc-border flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold font-mono text-atc-text tracking-tight">
              {aircraft.callsign}
            </h2>
            {aircraft.onGround ? (
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded-[2px] bg-atc-border text-atc-muted">
                Ground
              </span>
            ) : null}
            {isEmergency ? (
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded-[2px] bg-atc-danger/20 text-atc-danger border border-atc-danger/40 font-bold">
                Squawk {aircraft.squawk}
              </span>
            ) : null}
          </div>
          <div className="text-xs text-atc-muted mt-0.5">
            {aircraft.originCountry} • <span className="font-mono uppercase">{aircraft.icao24}</span>
          </div>
        </div>

        <button
          onClick={() => setSelectedAircraft(null)}
          title="Close details"
          className="p-1 rounded-[2px] text-atc-muted hover:text-atc-text hover:bg-atc-surface-hover transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Action Strip: Follow Camera & Units */}
      <div className="px-4 py-2 border-b border-atc-border bg-atc-strip flex items-center justify-between text-xs">
        <button
          onClick={() => setIsFollowingSelected(!isFollowingSelected)}
          className={`px-2 py-1 rounded-[2px] text-[11px] font-medium flex items-center gap-1.5 transition-colors ${
            isFollowingSelected
              ? "bg-atc-accent/20 border border-atc-accent text-atc-accent"
              : "bg-atc-surface-hover border border-atc-border text-atc-muted hover:text-atc-text"
          }`}
        >
          <Crosshair className="w-3 h-3" />
          <span>{isFollowingSelected ? "Following camera" : "Follow aircraft"}</span>
        </button>

        <button
          onClick={() => setUnitSystem(unitSystem === "aviation" ? "metric" : "aviation")}
          className="text-[11px] text-atc-muted hover:text-atc-text font-mono transition-colors"
        >
          Units: {unitSystem === "aviation" ? "ft / kts" : "m / kmh"}
        </button>
      </div>

      {/* Flight Profile Chart */}
      <div className="p-4 border-b border-atc-border">
        <AltitudeProfileChart
          history={aircraft.history || []}
          currentAltFt={aircraft.baroAltitudeFt}
        />
      </div>

      {/* 2-Column Key/Value Table with Row Dividers */}
      <div className="divide-y divide-atc-border text-xs">
        {/* Altitude */}
        <div className="px-4 py-2 flex items-center justify-between">
          <span className="text-atc-muted">Altitude</span>
          <span className="font-mono tabular-nums text-sm text-atc-text">
            {aircraft.onGround ? "On Ground" : altitudeText}
          </span>
        </div>

        {/* Ground speed */}
        <div className="px-4 py-2 flex items-center justify-between">
          <span className="text-atc-muted">Ground speed</span>
          <span className="font-mono tabular-nums text-sm text-atc-text">
            {speedText}
          </span>
        </div>

        {/* Track (Heading) */}
        <div className="px-4 py-2 flex items-center justify-between">
          <span className="text-atc-muted">Track</span>
          <span className="font-mono tabular-nums text-sm text-atc-text">
            {aircraft.trueTrack !== null
              ? `${aircraft.trueTrack}° (${getHeadingCompass(aircraft.trueTrack)})`
              : "---"}
          </span>
        </div>

        {/* Vertical rate */}
        <div className="px-4 py-2 flex items-center justify-between">
          <span className="text-atc-muted">Vertical rate</span>
          <span className="font-mono tabular-nums text-sm text-atc-text">
            {getVerticalRateText()}
          </span>
        </div>

        {/* Squawk */}
        <div className="px-4 py-2 flex items-center justify-between">
          <span className="text-atc-muted">Squawk</span>
          <span
            className={`font-mono text-sm ${
              isEmergency ? "text-atc-danger font-bold" : "text-atc-text"
            }`}
          >
            {aircraft.squawk || "---"}
          </span>
        </div>

        {/* Position Coordinates */}
        <div className="px-4 py-2 flex items-center justify-between">
          <span className="text-atc-muted">Position</span>
          <span className="font-mono tabular-nums text-sm text-atc-text">
            {lat !== null && lon !== null ? `${lat.toFixed(4)}, ${lon.toFixed(4)}` : "---"}
          </span>
        </div>

        {/* Last contact */}
        <div className="px-4 py-2 flex items-center justify-between">
          <span className="text-atc-muted">Last contact</span>
          <span className="font-mono tabular-nums text-sm text-atc-text">
            {secondsSinceReport}s ago
          </span>
        </div>

        {/* Tracked Waypoints */}
        <div className="px-4 py-2 flex items-center justify-between">
          <span className="text-atc-muted">Recorded path</span>
          <span className="font-mono tabular-nums text-xs text-atc-muted">
            {aircraft.history?.length || 0} waypoints
          </span>
        </div>
      </div>

      {/* Footer: Data Source Note */}
      <div className="mt-auto p-4 border-t border-atc-border text-[11px] text-atc-muted">
        <div>OpenSky ADS-B live transponder feed</div>
        {aircraft.isDeadReckoned ? (
          <div className="text-[10px] text-atc-accent mt-0.5">
            Position extrapolated via dead reckoning (1Hz)
          </div>
        ) : null}
      </div>
    </aside>
  );
}
