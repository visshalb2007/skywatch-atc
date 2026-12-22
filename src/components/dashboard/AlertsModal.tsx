"use client";

import { useAirspaceStore } from "@/store/useAirspaceStore";
import { X } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function AlertsModal({ isOpen, onClose }: Props) {
  const {
    alerts,
    unreadAlertCount,
    dismissAlert,
    clearAllAlerts,
    setSelectedAircraft,
  } = useAirspaceStore();

  if (!isOpen) return null;

  const activeAlerts = alerts.filter((a) => !a.isDismissed);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0b2545]/55">
      <div className="flex max-h-[80vh] w-full max-w-xl flex-col overflow-hidden rounded-[2px] border border-[#0b2545]/30 bg-[#f8f5ee] text-[#0b2545] text-xs">
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#c9c3b4] bg-[#f1ede2] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-[#0b2545]">Airspace Alerts</span>
            {unreadAlertCount > 0 ? (
              <span className="px-1.5 py-0.2 rounded-[2px] bg-[#c53030] text-white font-mono text-[10px] font-bold">
                {unreadAlertCount}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-3">
            {activeAlerts.length > 0 ? (
              <button
                onClick={clearAllAlerts}
                className="text-[11px] text-[#55657a] hover:text-[#0b2545] transition-colors"
              >
                Clear all
              </button>
            ) : null}
            <button
              onClick={onClose}
              className="p-1 rounded-[2px] text-[#55657a] hover:text-[#0b2545] hover:bg-[#e7e2d6] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Alerts List */}
        <div className="p-4 overflow-y-auto space-y-2 flex-1">
          {activeAlerts.length === 0 ? (
            <div className="py-8 text-center text-[#55657a]">
              No active transponder emergencies or airspace alerts.
            </div>
          ) : (
            activeAlerts.map((alert) => {
              const isCrit = alert.severity === "emergency";
              const timeString = new Date(alert.timestamp).toLocaleTimeString();

              return (
                <div
                  key={alert.id}
                  className={`p-3 rounded-[2px] border flex items-start justify-between gap-3 ${
                    isCrit
                      ? "bg-[#c53030]/10 border-[#c53030]/40"
                      : "bg-[#e7e2d6]/50 border-[#c9c3b4]"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-semibold text-xs ${
                          isCrit ? "text-[#c53030]" : "text-[#a8660f]"
                        }`}
                      >
                        {alert.title}
                      </span>
                      <span className="text-[10px] text-[#55657a] font-mono">
                        {timeString}
                      </span>
                    </div>
                    <div className="text-xs text-[#33465c]">{alert.message}</div>
                    <div className="text-[11px] text-[#55657a] flex items-center gap-2 pt-0.5 font-mono">
                      <span>Callsign: <strong className="text-[#0b2545]">{alert.callsign}</strong></span>
                      <span>•</span>
                      <span>ICAO: <strong className="text-[#0b2545] uppercase">{alert.icao24}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => {
                        setSelectedAircraft(alert.icao24);
                        onClose();
                      }}
                      className="px-2 py-1 rounded-[2px] bg-[#c9c3b4] hover:bg-[#d8d2c4] text-[#0b2545] text-[11px] transition-colors font-medium"
                    >
                      Locate
                    </button>
                    <button
                      onClick={() => dismissAlert(alert.id)}
                      title="Dismiss"
                      className="p-1 rounded-[2px] text-[#55657a] hover:text-[#0b2545] transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
