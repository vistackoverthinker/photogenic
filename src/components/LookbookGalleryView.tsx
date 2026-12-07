import React, { useEffect, useMemo, useState } from 'react';
import { Camera, Download, Layers, Trash2, X } from 'lucide-react';
import type { AspectRatioKey, LookbookShot } from '../types';
import { PoseSvgOverlay } from './PoseSvgOverlay';
import { downloadDataUrlAsJpeg } from '../utils/capture';

interface LookbookGalleryViewProps {
  shots: LookbookShot[];
  onDeleteShot: (id: string) => void;
  onOpenViewfinder: () => void;
}

export const LookbookGalleryView: React.FC<LookbookGalleryViewProps> = ({
  shots,
  onDeleteShot,
  onOpenViewfinder,
}) => {
  const [aspectFilter, setAspectFilter] = useState<AspectRatioKey | 'all'>('all');
  const [lightboxShot, setLightboxShot] = useState<LookbookShot | null>(null);
  const [compareOverlay, setCompareOverlay] = useState<boolean>(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredShots = useMemo(() => {
    if (aspectFilter === 'all') return shots;
    return shots.filter((s) => s.aspectRatio === aspectFilter);
  }, [shots, aspectFilter]);

  useEffect(() => {
    if (!lightboxShot) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxShot(null);
        setConfirmDeleteId(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxShot]);

  const handleDownload = (shot: LookbookShot) => {
    const slug = shot.poseTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadDataUrlAsJpeg(shot.dataUrl, `photogenic-${slug}-${shot.aspectRatio.replace(':', 'x')}.jpg`);
  };

  const handleConfirmDelete = (id: string) => {
    onDeleteShot(id);
    setConfirmDeleteId(null);
    if (lightboxShot?.id === id) {
      setLightboxShot(null);
    }
  };

  const formatTimestamp = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E4E2DC] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium text-[#686660]">
            Personal Contact Sheet · Stored Locally on This Device
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-[#141413] sm:text-5xl">
            Captured Lookbook
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#4E4D48]">
            Every frame captured through the live viewfinder is cropped cleanly to your chosen
            aspect ratio without burning in the guide lines. Inspect alignment or export full JPEGs.
          </p>
        </div>

        {/* Aspect Ratio Filter */}
        {shots.length > 0 && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 rounded-lg bg-[#EFECE6] p-1">
              {(['all', '4:5', '9:16', '3:2'] as (AspectRatioKey | 'all')[]).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => setAspectFilter(ratio)}
                  className={`rounded-md px-3 py-1.5 font-mono text-xs font-medium tabular-nums whitespace-nowrap transition-colors ${
                    aspectFilter === ratio
                      ? 'bg-white text-[#141413] shadow-2xs'
                      : 'text-[#686660] hover:text-[#141413]'
                  }`}
                >
                  {ratio === 'all' ? `All (${shots.length})` : ratio}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Empty State */}
      {shots.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-[#E4E2DC] bg-white px-6 py-20 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#EFECE6] text-[#141413]">
            <Camera className="h-6 w-6" />
          </div>
          <h2 className="mt-5 font-serif text-3xl font-semibold text-[#141413]">
            Your contact sheet is ready
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#686660]">
            Open the live camera viewfinder, align inside a curated pose frame, and press the
            shutter release to save your first model-grade photograph here.
          </p>
          <button
            type="button"
            onClick={onOpenViewfinder}
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-[#D92B2B] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C] whitespace-nowrap"
          >
            <Camera className="h-4 w-4" />
            <span>Open Live Viewfinder</span>
          </button>
        </div>
      ) : filteredShots.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#E4E2DC] bg-white px-6 py-14 text-center">
          <p className="text-sm font-medium text-[#141413]">
            No shots captured in {aspectFilter} format yet.
          </p>
          <button
            type="button"
            onClick={() => setAspectFilter('all')}
            className="mt-3 text-xs font-semibold text-[#D92B2B] hover:underline"
          >
            Show all captured frames
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredShots.map((shot) => (
            <article
              key={shot.id}
              className="group overflow-hidden rounded-2xl border border-[#E4E2DC] bg-white transition-colors hover:border-[#141413]"
            >
              <button
                type="button"
                onClick={() => {
                  setLightboxShot(shot);
                  setCompareOverlay(false);
                  setConfirmDeleteId(null);
                }}
                className="relative block aspect-[4/5] w-full overflow-hidden bg-[#111111] focus-visible:outline-none"
              >
                <img
                  src={shot.dataUrl}
                  alt={shot.poseTitle}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <span className="absolute left-3.5 top-3.5 rounded bg-black/60 px-2 py-0.5 font-mono text-[11px] tabular-nums text-white backdrop-blur-xs">
                  {shot.aspectRatio}
                </span>
              </button>

              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-serif text-xl font-semibold text-[#141413]">
                      {shot.poseTitle}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-[#686660]">
                      {shot.groupSize} · {shot.location} · {formatTimestamp(shot.capturedAt)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#E4E2DC] pt-3">
                  <button
                    type="button"
                    onClick={() => handleDownload(shot)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141413] transition-colors hover:text-[#D92B2B]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download JPEG</span>
                  </button>

                  {confirmDeleteId === shot.id ? (
                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => handleConfirmDelete(shot.id)}
                        className="font-semibold text-[#D92B2B] hover:underline"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-[#686660] hover:text-[#141413]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(shot.id)}
                      aria-label={`Delete ${shot.poseTitle}`}
                      className="inline-flex items-center gap-1 text-xs text-[#686660] transition-colors hover:text-[#D92B2B]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      {lightboxShot && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0A]/92 p-4 backdrop-blur-xs sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`Lightbox preview for ${lightboxShot.poseTitle}`}
          onClick={() => setLightboxShot(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-[#141413] text-white shadow-2xl lg:grid lg:grid-cols-[minmax(0,1fr)_320px]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setLightboxShot(null)}
              aria-label="Close lightbox"
              className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white hover:text-[#141413]"
            >
              <X className="h-4 w-4" />
            </button>

            {/* High-Resolution Image + Optional Pose Alignment Comparison */}
            <div className="relative flex max-h-[68vh] items-center justify-center bg-black p-4 lg:max-h-[88vh]">
              <div className="relative inline-flex max-h-full max-w-full items-center justify-center overflow-hidden rounded-lg">
                <img
                  src={lightboxShot.dataUrl}
                  alt={lightboxShot.poseTitle}
                  referrerPolicy="no-referrer"
                  className="max-h-[64vh] w-auto max-w-full object-contain lg:max-h-[82vh]"
                />
                {compareOverlay && (
                  <PoseSvgOverlay
                    frameKey={lightboxShot.frameKey}
                    color="vermilion"
                    opacity={0.85}
                    mirrored={lightboxShot.mirroredOverlay}
                    className="absolute inset-0 h-full w-full p-2"
                  />
                )}
              </div>
            </div>

            {/* Shot Metadata & Export Panel */}
            <div className="flex flex-col justify-between border-t border-white/10 bg-[#1A1A18] p-6 lg:border-l lg:border-t-0">
              <div>
                <p className="font-mono text-xs tabular-nums text-white/60">
                  {lightboxShot.aspectRatio} · {formatTimestamp(lightboxShot.capturedAt)}
                </p>
                <h2 className="mt-2 font-serif text-3xl font-semibold leading-tight text-white">
                  {lightboxShot.poseTitle}
                </h2>
                <p className="mt-2 text-xs text-white/70">
                  {lightboxShot.groupSize} · {lightboxShot.event} · {lightboxShot.location}
                </p>

                <div className="mt-6 border-t border-white/10 pt-5">
                  <button
                    type="button"
                    onClick={() => setCompareOverlay((prev) => !prev)}
                    className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors ${
                      compareOverlay
                        ? 'border-[#D92B2B] bg-[#D92B2B] text-white'
                        : 'border-white/20 bg-white/5 text-white hover:bg-white/15'
                    }`}
                  >
                    <Layers className="h-4 w-4" />
                    <span>{compareOverlay ? 'Hide Pose Frame Check' : 'Compare with Pose Frame'}</span>
                  </button>
                  <p className="mt-2.5 text-[11px] leading-relaxed text-white/55">
                    Toggle the original architectural guide over your shot to inspect stance, head
                    tilt, and framing alignment.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={() => handleDownload(lightboxShot)}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 text-xs font-semibold text-[#141413] transition-colors hover:bg-[#EFECE6]"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Full JPEG</span>
                </button>

                {confirmDeleteId === lightboxShot.id ? (
                  <div className="flex items-center justify-between rounded-xl border border-[#D92B2B]/50 bg-[#D92B2B]/15 px-3.5 py-2.5 text-xs">
                    <span className="text-white/90">Remove this shot?</span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleConfirmDelete(lightboxShot.id)}
                        className="font-semibold text-[#FCA5A5] hover:text-white"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-white/70 hover:text-white"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(lightboxShot.id)}
                    className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-xs font-medium text-white/65 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete Shot</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
