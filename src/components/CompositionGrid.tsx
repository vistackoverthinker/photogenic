import React, { useEffect, useState } from 'react';
import type { GridMode } from '../types';

interface CompositionGridProps {
  gridMode: GridMode;
  showHorizon: boolean;
}

export const CompositionGrid: React.FC<CompositionGridProps> = ({
  gridMode,
  showHorizon,
}) => {
  const [tiltDeg, setTiltDeg] = useState<number>(0);
  const [hasLiveSensor, setHasLiveSensor] = useState<boolean>(false);

  useEffect(() => {
    if (!showHorizon || typeof window === 'undefined') return;

    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (typeof event.gamma === 'number' && !Number.isNaN(event.gamma)) {
        const clamped = Math.max(-25, Math.min(25, event.gamma));
        setTiltDeg(clamped);
        setHasLiveSensor(true);
      }
    };

    window.addEventListener('deviceorientation', handleOrientation);
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, [showHorizon]);

  const isLevel = Math.abs(tiltDeg) <= 1.5;

  return (
    <div className="pointer-events-none absolute inset-0 select-none overflow-hidden" aria-hidden="true">
      {/* Rule of Thirds */}
      {gridMode === 'thirds' && (
        <div className="absolute inset-0">
          <div className="absolute inset-y-0 left-1/3 w-px bg-white/25" />
          <div className="absolute inset-y-0 left-2/3 w-px bg-white/25" />
          <div className="absolute inset-x-0 top-1/3 h-px bg-white/25" />
          <div className="absolute inset-x-0 top-2/3 h-px bg-white/25" />
        </div>
      )}

      {/* Golden Ratio / Phi (38.2% & 61.8%) */}
      {gridMode === 'golden' && (
        <div className="absolute inset-0">
          <div className="absolute inset-y-0 left-[38.2%] w-px bg-white/28" />
          <div className="absolute inset-y-0 left-[61.8%] w-px bg-white/28" />
          <div className="absolute inset-x-0 top-[38.2%] h-px bg-white/28" />
          <div className="absolute inset-x-0 top-[61.8%] h-px bg-white/28" />
        </div>
      )}

      {/* Center Crosshair */}
      {gridMode === 'crosshair' && (
        <div className="absolute inset-0">
          <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/22" />
          <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/22" />
          <div className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/45" />
        </div>
      )}

      {/* Horizon Spirit Level */}
      {showHorizon && (
        <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 items-center justify-center">
          {/* Outer static reference ticks */}
          <div className="flex w-[72%] items-center justify-between">
            <div className="h-px w-8 bg-white/45" />
            <div className="relative flex items-center justify-center">
              {/* Tilting inner spirit bar */}
              <div
                className={`h-[1.5px] w-24 transition-transform duration-100 ${
                  isLevel ? 'bg-[#F8F7F4]' : 'bg-[#D92B2B]'
                }`}
                style={{ transform: `rotate(${-tiltDeg}deg)` }}
              />
              <span
                className={`absolute -top-5 whitespace-nowrap rounded bg-black/55 px-1.5 py-0.5 font-mono text-[10px] tracking-wider tabular-nums backdrop-blur-xs ${
                  isLevel ? 'text-white/90' : 'text-[#FCA5A5]'
                }`}
              >
                {hasLiveSensor
                  ? `${isLevel ? 'LEVEL' : 'TILT'} ${Math.abs(tiltDeg).toFixed(1)}°`
                  : 'HORIZON 0.0°'}
              </span>
            </div>
            <div className="h-px w-8 bg-white/45" />
          </div>
        </div>
      )}
    </div>
  );
};
