import React, { useEffect, useState } from 'react';
import { Camera, Heart, Layers, X } from 'lucide-react';
import type { PoseItem } from '../types';
import { PoseSvgOverlay } from './PoseSvgOverlay';

interface PoseDetailModalProps {
  pose: PoseItem | null;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (poseId: string) => void;
  onLoadInViewfinder: (pose: PoseItem) => void;
}

export const PoseDetailModal: React.FC<PoseDetailModalProps> = ({
  pose,
  isFavorite,
  onClose,
  onToggleFavorite,
  onLoadInViewfinder,
}) => {
  const [showOverlayOnPhoto, setShowOverlayOnPhoto] = useState<boolean>(true);
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  useEffect(() => {
    setImgFailed(false);
    setShowOverlayOnPhoto(true);
  }, [pose?.id]);

  useEffect(() => {
    if (!pose) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [pose, onClose]);

  if (!pose) return null;

  const hasValidPhoto = Boolean(pose.referenceImage && !imgFailed);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/75 p-4 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pose-detail-title"
      onClick={onClose}
    >
      <div
        className="relative grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-2xl bg-white shadow-2xl md:grid-cols-[1fr_1.1fr] md:overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close pose details"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#141413] shadow-xs transition-colors hover:bg-[#141413] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Media Plate */}
        <div className="relative flex min-h-[340px] items-center justify-center overflow-hidden bg-[#111111] md:min-h-[540px]">
          {hasValidPhoto ? (
            <>
              <img
                src={pose.referenceImage}
                alt={`Reference portrait for ${pose.title}`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover object-top"
              />
              {showOverlayOnPhoto && (
                <div className="pointer-events-none absolute inset-0 bg-black/20">
                  <PoseSvgOverlay
                    frameKey={pose.frameKey}
                    color="light"
                    opacity={0.85}
                    className="h-full w-full p-4"
                  />
                </div>
              )}
              <button
                type="button"
                onClick={() => setShowOverlayOnPhoto((prev) => !prev)}
                className="absolute bottom-4 left-4 z-10 flex items-center gap-1.5 rounded-lg bg-black/70 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-xs transition-colors hover:bg-black/90"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>{showOverlayOnPhoto ? 'Hide Frame Guide' : 'Show Frame Guide'}</span>
              </button>
            </>
          ) : (
            <div className="relative flex h-full w-full flex-col items-center justify-center p-6">
              <PoseSvgOverlay
                frameKey={pose.frameKey}
                color="light"
                opacity={0.92}
                className="h-full max-h-[440px] w-full"
              />
              <span className="absolute bottom-4 left-4 font-mono text-[11px] text-white/65 tabular-nums">
                FRAME {pose.indexLabel} · {pose.recommendedAspect}
              </span>
            </div>
          )}
        </div>

        {/* Right Editorial Coaching Pane */}
        <div className="flex flex-col justify-between p-6 sm:p-8 md:max-h-[90vh] md:overflow-y-auto">
          <div>
            <p className="text-xs text-[#686660]">
              {pose.indexLabel} · {pose.groupSize} · {pose.event} · {pose.location}
            </p>
            <h2
              id="pose-detail-title"
              className="mt-2 font-serif text-3xl font-semibold leading-tight text-[#141413]"
            >
              {pose.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4E4D48]">{pose.subtitle}</p>

            {/* Technical Optical Specs */}
            <div className="mt-5 grid grid-cols-2 gap-3 border-y border-[#E4E2DC] py-4 text-xs">
              <div>
                <span className="block text-[#686660]">Recommended Frame</span>
                <span className="mt-0.5 block font-mono font-medium tabular-nums text-[#141413]">
                  {pose.recommendedAspect} · {pose.difficulty}
                </span>
              </div>
              <div>
                <span className="block text-[#686660]">Camera &amp; Optics</span>
                <span className="mt-0.5 block font-medium text-[#141413]">{pose.lensTip}</span>
              </div>
              <div className="col-span-2">
                <span className="block text-[#686660]">Lighting Direction</span>
                <span className="mt-0.5 block font-medium text-[#141413]">{pose.lightingTip}</span>
              </div>
            </div>

            {/* 4-Step Direction */}
            <div className="mt-5">
              <h3 className="text-xs font-semibold tracking-tight text-[#141413]">
                Four-Step Posing Breakdown
              </h3>
              <ol className="mt-3 space-y-3">
                {pose.coachingSteps.map((step, idx) => (
                  <li key={step.label} className="flex gap-3">
                    <span className="mt-0.5 font-mono text-xs font-medium tabular-nums text-[#D92B2B]">
                      0{idx + 1}.
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-[#141413]">{step.label}</p>
                      <p className="mt-0.5 text-[13px] leading-relaxed text-[#4E4D48]">
                        {step.cue}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="mt-7 flex items-center gap-3 border-t border-[#E4E2DC] pt-5">
            <button
              type="button"
              onClick={() => onLoadInViewfinder(pose)}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#D92B2B] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C] whitespace-nowrap"
            >
              <Camera className="h-4 w-4" />
              <span>Load in Viewfinder</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleFavorite(pose.id)}
              className={`flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors whitespace-nowrap ${
                isFavorite
                  ? 'border-[#D92B2B]/30 bg-[#FEF2F2] text-[#D92B2B]'
                  : 'border-[#E4E2DC] bg-white text-[#141413] hover:border-[#141413]'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
              <span>{isFavorite ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
