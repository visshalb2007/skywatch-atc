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
      <div className="atc-strip w-[min(92vw,440px)] border-2 border-[#0b2545]/70 bg-[#f8f5ee] text-[#0b2545]">
        <div className="flex items-center justify-between border-b border-[#0b2545]/25 px-4 py-1.5 font-mono text-[11px] text-[#55657a]">
          <span>Flight progress strip</span>
          <span>ADS-B</span>
        </div>
        <div className="px-4 py-4">
          <p className="text-xl font-bold tracking-[-0.01em]">SkyWatch ATC</p>
          <p className="mt-1 text-sm text-[#55657a]">Opening the airspace display</p>
        </div>
        <div className="flex border-t border-[#0b2545]/25 font-mono text-[10px] text-[#55657a]">
          <span className="flex-1 border-r border-[#0b2545]/25 px-4 py-1.5">Feed OpenSky</span>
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
