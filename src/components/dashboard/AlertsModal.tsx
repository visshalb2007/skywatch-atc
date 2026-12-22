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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-atc-text/55">
      <div className="flex max-h-[80vh] w-full max-w-xl flex-col overflow-hidden rounded-[2px] border border-atc-text/30 bg-atc-surface text-atc-text text-xs">
        {/* Header */}
        <div className="px-4 py-3 border-b border-atc-border bg-atc-strip flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-atc-text">Airspace Alerts</span>
            {unreadAlertCount > 0 ? (
              <span className="px-1.5 py-0.2 rounded-[2px] bg-atc-danger text-white font-mono text-[10px] font-bold">
                {unreadAlertCount}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-3">
            {activeAlerts.length > 0 ? (
              <button
                onClick={clearAllAlerts}
                className="text-[11px] text-atc-muted hover:text-atc-text transition-colors"
              >
                Clear all
              </button>
            ) : null}
            <button
              onClick={onClose}
              className="p-1 rounded-[2px] text-atc-muted hover:text-atc-text hover:bg-atc-surface-hover transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Alerts List */}
        <div className="p-4 overflow-y-auto space-y-2 flex-1">
          {activeAlerts.length === 0 ? (
            <div className="py-8 text-center text-atc-muted">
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
                      ? "bg-atc-danger/10 border-atc-danger/40"
                      : "bg-atc-surface-hover/50 border-atc-border"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-semibold text-xs ${
                          isCrit ? "text-atc-danger" : "text-atc-accent"
                        }`}
                      >
                        {alert.title}
                      </span>
                      <span className="text-[10px] text-atc-muted font-mono">
                        {timeString}
                      </span>
                    </div>
                    <div className="text-xs text-atc-muted">{alert.message}</div>
                    <div className="text-[11px] text-atc-muted flex items-center gap-2 pt-0.5 font-mono">
                      <span>Callsign: <strong className="text-atc-text">{alert.callsign}</strong></span>
                      <span>•</span>
                      <span>ICAO: <strong className="text-atc-text uppercase">{alert.icao24}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => {
                        setSelectedAircraft(alert.icao24);
                        onClose();
                      }}
                      className="px-2 py-1 rounded-[2px] bg-atc-border hover:bg-atc-border-strong text-atc-text text-[11px] transition-colors font-medium"
                    >
                      Locate
                    </button>
                    <button
                      onClick={() => dismissAlert(alert.id)}
                      title="Dismiss"
                      className="p-1 rounded-[2px] text-atc-muted hover:text-atc-text transition-colors"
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
