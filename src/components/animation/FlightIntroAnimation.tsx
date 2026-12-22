"use client";

import { useState, useEffect, useRef } from "react";

interface Props {
  onComplete?: () => void;
}

/**
 * One orchestrated opening moment: a single flight-progress strip is laid on the
 * scope, holds briefly, and fades out. No particles, no neon flyover.
 */
export default function FlightIntroAnimation({ onComplete }: Props) {
  const [isVisible, setIsVisible] = useState(true);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onCompleteRef.current?.();
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="atc-intro fixed inset-0 z-[1000] pointer-events-none overflow-hidden select-none flex items-center justify-center">
      <div className="atc-strip w-[min(92vw,440px)] border-2 border-atc-text/70 bg-atc-surface text-atc-text">
        <div className="flex items-center justify-between border-b border-atc-text/25 px-4 py-1.5 font-mono text-[11px] text-atc-muted">
          <span>Flight progress strip</span>
          <span>ADS-B</span>
        </div>
        <div className="px-4 py-4">
          <p className="text-xl font-bold tracking-[-0.01em]">SkyWatch ATC</p>
          <p className="mt-1 text-sm text-atc-muted">Opening the airspace display</p>
        </div>
        <div className="flex border-t border-atc-text/25 font-mono text-[10px] text-atc-muted">
          <span className="flex-1 border-r border-atc-text/25 px-4 py-1.5">Feed OpenSky</span>
          <span className="flex-1 px-4 py-1.5">View chart and strips</span>
        </div>
      </div>

      <style jsx>{`
        .atc-intro {
          background: rgba(15, 34, 56, 0.94);
          animation: atcIntroFade 1500ms ease forwards;
        }
        .atc-strip {
          animation: atcStripIn 550ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @keyframes atcStripIn {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes atcIntroFade {
          0% {
            opacity: 1;
          }
          78% {
            opacity: 1;
          }
          100% {
            opacity: 0;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .atc-strip {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
