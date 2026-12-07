import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  FlipHorizontal2,
  Grid3X3,
  Heart,
  Image as ImageIcon,
  RefreshCw,
  SlidersHorizontal,
  Timer,
  X,
} from 'lucide-react';
import type {
  AspectRatioKey,
  GridMode,
  LookbookShot,
  OverlayColor,
  PoseItem,
  TimerOption,
  ViewfinderSettings,
} from '../types';
import { CURATED_POSES } from '../data/poses';
import { PoseSvgOverlay } from './PoseSvgOverlay';
import { CompositionGrid } from './CompositionGrid';
import { captureVideoToAspectJpeg, playShutterSound } from '../utils/capture';

interface ViewfinderStudioProps {
  settings: ViewfinderSettings;
  onUpdateSettings: (patch: Partial<ViewfinderSettings>) => void;
  favoriteIds: string[];
  onToggleFavorite: (poseId: string) => void;
  lookbookShots: LookbookShot[];
  onCaptureShot: (shot: LookbookShot) => void;
  onOpenLookbook: () => void;
  autoStartSignal: number;
}

type RailFilter = 'all' | 'Solo' | 'Couple' | 'Group' | 'saved';

const ASPECT_OPTIONS: { key: AspectRatioKey; label: string; hint: string }[] = [
  { key: '4:5', label: '4:5', hint: 'Portrait' },
  { key: '9:16', label: '9:16', hint: 'Story' },
  { key: '3:2', label: '3:2', hint: 'Editorial' },
];

const GRID_OPTIONS: { key: GridMode; label: string }[] = [
  { key: 'none', label: 'Off' },
  { key: 'thirds', label: 'Thirds' },
  { key: 'golden', label: 'Phi' },
  { key: 'crosshair', label: 'Center' },
];

const TIMER_CYCLE: TimerOption[] = [0, 3, 5, 10];

const OVERLAY_COLORS: { key: OverlayColor; label: string; swatch: string }[] = [
  { key: 'light', label: 'Alabaster', swatch: '#FFFFFF' },
  { key: 'vermilion', label: 'Vermilion', swatch: '#D92B2B' },
  { key: 'gold', label: 'Warm Gold', swatch: '#F5D07B' },
];

export const ViewfinderStudio: React.FC<ViewfinderStudioProps> = ({
  settings,
  onUpdateSettings,
  favoriteIds,
  onToggleFavorite,
  lookbookShots,
  onCaptureShot,
  onOpenLookbook,
  autoStartSignal,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const countdownIntervalRef = useRef<number | null>(null);

  const [railFilter, setRailFilter] = useState<RailFilter>('all');
  const [cameraStatus, setCameraStatus] = useState<'idle' | 'starting' | 'active' | 'error'>('idle');
  const [cameraError, setCameraError] = useState<string>('');
  const [countdown, setCountdown] = useState<number | null>(null);
  const [showFlash, setShowFlash] = useState<boolean>(false);
  const [captureNotice, setCaptureNotice] = useState<string | null>(null);
  const [mobileCuesOpen, setMobileCuesOpen] = useState<boolean>(false);

  const activePose: PoseItem = useMemo(
    () => CURATED_POSES.find((p) => p.id === settings.activePoseId) ?? CURATED_POSES[0],
    [settings.activePoseId]
  );

  const isFavorite = favoriteIds.includes(activePose.id);

  const railPoses = useMemo(() => {
    return CURATED_POSES.filter((pose) => {
      if (railFilter === 'saved') return favoriteIds.includes(pose.id);
      if (railFilter === 'Solo') return pose.groupSize === 'Solo';
      if (railFilter === 'Couple') return pose.groupSize === 'Couple';
      if (railFilter === 'Group') return pose.groupSize === 'Trio' || pose.groupSize === 'Group 4+';
      return true;
    });
  }, [railFilter, favoriteIds]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraStatus('idle');
  }, []);

  const startCamera = useCallback(
    async (facingModeOverride?: 'user' | 'environment') => {
      const targetFacing = facingModeOverride ?? settings.facingMode;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraStatus('error');
        setCameraError('Live camera access is not supported in this browser.');
        return;
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }

      setCameraStatus('starting');
      setCameraError('');

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: targetFacing },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });
        streamRef.current = stream;
        setCameraStatus('active');
        requestAnimationFrame(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(() => {});
          }
        });
      } catch (err) {
        const message =
          err instanceof DOMException && err.name === 'NotAllowedError'
            ? 'Camera permission was declined. Allow camera access in your browser bar and retry.'
            : err instanceof DOMException && err.name === 'NotFoundError'
              ? 'No camera device was detected. Connect a webcam or switch to a mobile device.'
              : 'Unable to open the camera stream right now. Please try again.';
        setCameraError(message);
        setCameraStatus('error');
      }
    },
    [settings.facingMode]
  );

  // Clean up camera stream and timers on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (countdownIntervalRef.current) {
        window.clearInterval(countdownIntervalRef.current);
      }
    };
  }, []);

  // Re-attach stream if video element mounts while active
  useEffect(() => {
    if (cameraStatus === 'active' && videoRef.current && streamRef.current) {
      if (videoRef.current.srcObject !== streamRef.current) {
        videoRef.current.srcObject = streamRef.current;
        videoRef.current.play().catch(() => {});
      }
    }
  }, [cameraStatus]);

  // Trigger camera start when Top Bar primary CTA requests it
  const prevSignalRef = useRef<number>(autoStartSignal);
  useEffect(() => {
    if (autoStartSignal !== prevSignalRef.current) {
      prevSignalRef.current = autoStartSignal;
      if (cameraStatus !== 'active') {
        startCamera();
      }
    }
  }, [autoStartSignal, cameraStatus, startCamera]);

  const executeShutterCapture = useCallback(() => {
    const video = videoRef.current;
    if (!video || cameraStatus !== 'active') {
      setCaptureNotice('Enable your camera first to capture a live frame.');
      window.setTimeout(() => setCaptureNotice(null), 2600);
      return;
    }

    const dataUrl = captureVideoToAspectJpeg(video, settings.aspectRatio, settings.mirrorCamera);
    if (!dataUrl) {
      setCaptureNotice('Camera is still initializing—try the shutter again in a moment.');
      window.setTimeout(() => setCaptureNotice(null), 2400);
      return;
    }

    playShutterSound();
    setShowFlash(true);
    window.setTimeout(() => setShowFlash(false), 240);

    const shot: LookbookShot = {
      id: `shot_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      dataUrl,
      poseId: activePose.id,
      poseTitle: activePose.title,
      frameKey: activePose.frameKey,
      aspectRatio: settings.aspectRatio,
      event: activePose.event,
      location: activePose.location,
      groupSize: activePose.groupSize,
      capturedAt: new Date().toISOString(),
      mirroredOverlay: settings.mirrorOverlay,
    };

    onCaptureShot(shot);
    setCaptureNotice(`Saved "${activePose.title}" to Lookbook`);
    window.setTimeout(() => setCaptureNotice(null), 3200);
  }, [
    activePose,
    cameraStatus,
    onCaptureShot,
    settings.aspectRatio,
    settings.mirrorCamera,
    settings.mirrorOverlay,
  ]);

  const handleShutterPress = useCallback(() => {
    // Cancel active countdown on second press
    if (countdown !== null) {
      if (countdownIntervalRef.current) {
        window.clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
      setCountdown(null);
      return;
    }

    if (cameraStatus !== 'active') {
      startCamera();
      return;
    }

    if (settings.timerSeconds === 0) {
      executeShutterCapture();
      return;
    }

    let remaining = settings.timerSeconds;
    setCountdown(remaining);
    countdownIntervalRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        if (countdownIntervalRef.current) {
          window.clearInterval(countdownIntervalRef.current);
          countdownIntervalRef.current = null;
        }
        setCountdown(null);
        executeShutterCapture();
      } else {
        setCountdown(remaining);
      }
    }, 1000);
  }, [cameraStatus, countdown, executeShutterCapture, settings.timerSeconds, startCamera]);

  const handleCycleTimer = () => {
    const idx = TIMER_CYCLE.indexOf(settings.timerSeconds);
    const next = TIMER_CYCLE[(idx + 1) % TIMER_CYCLE.length];
    onUpdateSettings({ timerSeconds: next });
  };

  const handleSwitchCamera = () => {
    const nextFacing = settings.facingMode === 'user' ? 'environment' : 'user';
    onUpdateSettings({
      facingMode: nextFacing,
      mirrorCamera: nextFacing === 'user',
    });
    if (cameraStatus === 'active') {
      startCamera(nextFacing);
    }
  };

  // Compute precise aspect frame sizing inside the obsidian viewfinder stage
  const frameStyleClass =
    settings.aspectRatio === '9:16'
      ? 'h-full aspect-[9/16] max-w-full'
      : settings.aspectRatio === '3:2'
        ? 'w-full max-w-[660px] aspect-[3/2] max-h-full'
        : 'h-full aspect-[4/5] max-w-full';

  const latestShot = lookbookShots[0];

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[276px_minmax(0,1fr)_316px] lg:items-start">
        {/* LEFT RAIL: Quick Pose Selector */}
        <aside className="order-2 rounded-2xl border border-[#E4E2DC] bg-white p-4 lg:order-1 lg:sticky lg:top-24">
          <div className="flex items-center justify-between border-b border-[#E4E2DC] pb-3">
            <h2 className="text-sm font-semibold tracking-tight text-[#141413]">
              Pose Frames
            </h2>
            <span className="font-mono text-xs tabular-nums text-[#686660]">
              {railPoses.length} of {CURATED_POSES.length}
            </span>
          </div>

          {/* Segmented filter tabs */}
          <div
            className="mt-3 grid grid-cols-5 gap-1 rounded-lg bg-[#EFECE6] p-1"
            role="tablist"
            aria-label="Filter poses by group size"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'Solo', label: 'Solo' },
                { id: 'Couple', label: 'Duo' },
                { id: 'Group', label: 'Group' },
                { id: 'saved', label: 'Saved' },
              ] as { id: RailFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={railFilter === tab.id}
                onClick={() => setRailFilter(tab.id)}
                className={`rounded-md px-1.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                  railFilter === tab.id
                    ? 'bg-white text-[#141413] shadow-2xs'
                    : 'text-[#686660] hover:text-[#141413]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Pose List */}
          <div className="mt-3 max-h-[340px] space-y-1.5 overflow-y-auto pr-1 lg:max-h-[540px]">
            {railPoses.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm font-medium text-[#141413]">No saved poses yet</p>
                <p className="mt-1 text-xs text-[#686660]">
                  Bookmark favorite frames to access them quickly during a shoot.
                </p>
                <button
                  type="button"
                  onClick={() => setRailFilter('all')}
                  className="mt-3 text-xs font-medium text-[#D92B2B] underline-offset-4 hover:underline"
                >
                  View all frames
                </button>
              </div>
            ) : (
              railPoses.map((pose) => {
                const selected = pose.id === activePose.id;
                const saved = favoriteIds.includes(pose.id);
                return (
                  <div
                    key={pose.id}
                    className={`group flex items-center gap-3 rounded-xl border p-2 transition-colors ${
                      selected
                        ? 'border-[#141413] bg-[#F8F7F4]'
                        : 'border-transparent hover:border-[#E4E2DC] hover:bg-[#F8F7F4]/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ activePoseId: pose.id })}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-none"
                    >
                      <div className="relative flex h-12 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#141413]">
                        <PoseSvgOverlay
                          frameKey={pose.frameKey}
                          color={selected ? 'vermilion' : 'light'}
                          opacity={0.9}
                          compact
                          className="h-11 w-9"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] tabular-nums text-[#686660]">
                            {pose.indexLabel}
                          </span>
                          <p className="truncate text-[13px] font-semibold text-[#141413]">
                            {pose.title}
                          </p>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-[#686660]">
                          {pose.groupSize} · {pose.location}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFavorite(pose.id)}
                      aria-label={saved ? `Remove ${pose.title} from favorites` : `Save ${pose.title} to favorites`}
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                        saved
                          ? 'text-[#D92B2B]'
                          : 'text-[#9B9890] opacity-60 hover:text-[#141413] group-hover:opacity-100'
                      }`}
                    >
                      <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* CENTER FOCAL ANCHOR: Live Viewfinder Stage & Optical Controls */}
        <div className="order-1 flex flex-col gap-4 lg:order-2">
          {/* Matte Obsidian Viewfinder Chamber */}
          <div className="relative flex h-[540px] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#111111] p-4 sm:h-[620px] sm:p-6">
            {/* Top viewfinder optical readout */}
            <div className="pointer-events-none absolute inset-x-4 top-3.5 z-20 flex items-center justify-between text-[11px] text-white/75 sm:inset-x-6">
              <div className="flex items-center gap-2 font-mono tabular-nums">
                <span>{settings.aspectRatio}</span>
                <span aria-hidden="true">·</span>
                <span>{activePose.indexLabel}</span>
                <span className="hidden sm:inline" aria-hidden="true">
                  ·
                </span>
                <span className="hidden max-w-[200px] truncate font-sans text-white/90 sm:inline">
                  {activePose.title}
                </span>
              </div>
              <div className="pointer-events-auto flex items-center gap-2">
                {cameraStatus === 'active' ? (
                  <>
                    <button
                      type="button"
                      onClick={handleSwitchCamera}
                      className="flex h-8 items-center gap-1.5 rounded-lg bg-white/10 px-2.5 text-[11px] font-medium text-white backdrop-blur-xs transition-colors hover:bg-white/20 whitespace-nowrap"
                      title="Switch front or rear camera"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Switch Lens</span>
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="flex h-8 items-center gap-1.5 rounded-lg bg-white/10 px-2.5 text-[11px] font-medium text-white backdrop-blur-xs transition-colors hover:bg-white/20 whitespace-nowrap"
                    >
                      <CameraOff className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Stop</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => startCamera()}
                    disabled={cameraStatus === 'starting'}
                    className="flex h-8 items-center gap-1.5 rounded-lg bg-[#D92B2B] px-3 text-[11px] font-semibold text-white transition-colors hover:bg-[#B91C1C] disabled:opacity-60 whitespace-nowrap"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>{cameraStatus === 'starting' ? 'Opening Lens…' : 'Enable Camera'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Active Aspect Ratio Frame Mask */}
            <div
              className={`relative flex items-center justify-center overflow-hidden rounded-lg border border-white/25 bg-[#191918] shadow-2xl transition-all duration-200 ${frameStyleClass}`}
            >
              {/* Live Camera Feed */}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`h-full w-full object-cover ${
                  cameraStatus === 'active' ? 'opacity-100' : 'opacity-0'
                }`}
                style={{
                  transform: settings.mirrorCamera ? 'scaleX(-1)' : undefined,
                }}
              />

              {/* Studio Calibration Plate when Camera is Idle or Unavailable */}
              {cameraStatus !== 'active' && (
                <div className="absolute inset-0 flex flex-col items-center justify-end bg-gradient-to-b from-[#1D1D1B] via-[#161614] to-[#0E0E0D] p-5 text-center">
                  {/* Subtle drafting tone backdrop */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-20"
                    style={{
                      backgroundImage:
                        'radial-gradient(circle at 50% 35%, rgba(255,255,255,0.22), transparent 62%)',
                    }}
                  />
                  <div className="relative z-20 mb-2 max-w-[260px] rounded-xl bg-black/70 px-4 py-3 backdrop-blur-md">
                    {cameraStatus === 'error' ? (
                      <>
                        <p className="text-xs font-semibold text-white">Camera Unavailable</p>
                        <p className="mt-1 text-[11px] leading-relaxed text-white/75">
                          {cameraError}
                        </p>
                        <button
                          type="button"
                          onClick={() => startCamera()}
                          className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#D92B2B] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#B91C1C]"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Retry Camera
                        </button>
                      </>
                    ) : (
                      <>
                        <p className="text-xs font-semibold text-white">
                          Live Framing Studio Ready
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-white/75">
                          Preview any pose frame below or enable your camera to align live.
                        </p>
                        <button
                          type="button"
                          onClick={() => startCamera()}
                          disabled={cameraStatus === 'starting'}
                          className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#D92B2B] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#B91C1C] disabled:opacity-60"
                        >
                          <Camera className="h-3.5 w-3.5" />
                          {cameraStatus === 'starting' ? 'Connecting…' : 'Enable Live Camera'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Composition Grid + Horizon Spirit Level */}
              <CompositionGrid
                gridMode={settings.gridMode}
                showHorizon={settings.showHorizon}
              />

              {/* Architectural Pose Frame Silhouette Overlay */}
              <PoseSvgOverlay
                frameKey={activePose.frameKey}
                color={settings.overlayColor}
                opacity={settings.overlayOpacity}
                mirrored={settings.mirrorOverlay}
                className="absolute inset-0 h-full w-full p-2"
              />

              {/* Countdown Timer Overlay */}
              {countdown !== null && (
                <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/35 backdrop-blur-[1px]">
                  <span className="font-mono text-7xl font-medium tracking-tight tabular-nums text-white drop-shadow-lg">
                    {countdown}
                  </span>
                  <button
                    type="button"
                    onClick={handleShutterPress}
                    className="mt-4 rounded-lg bg-black/65 px-3 py-1.5 text-xs font-medium text-white hover:bg-black/85"
                  >
                    Cancel Timer
                  </button>
                </div>
              )}

              {/* Crisp Shutter Flash */}
              {showFlash && (
                <div className="animate-shutter-flash pointer-events-none absolute inset-0 z-40 bg-white" />
              )}
            </div>

            {/* Capture confirmation toast inside viewfinder bottom */}
            {captureNotice && (
              <div className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-xl bg-white px-4 py-2 text-xs font-medium text-[#141413] shadow-lg">
                <span>{captureNotice}</span>
                {lookbookShots.length > 0 && (
                  <button
                    type="button"
                    onClick={onOpenLookbook}
                    className="font-semibold text-[#D92B2B] hover:underline whitespace-nowrap"
                  >
                    View Lookbook
                  </button>
                )}
              </div>
            )}
          </div>

          {/* TACTILE OPTICAL CONTROL DECK */}
          <div className="rounded-2xl border border-[#E4E2DC] bg-white p-4 sm:p-5">
            {/* Primary Shutter & Quick Toggles Row */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E2DC] pb-4">
              {/* Aspect Ratio Selector */}
              <div className="flex items-center gap-1 rounded-lg bg-[#EFECE6] p-1">
                {ASPECT_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onUpdateSettings({ aspectRatio: opt.key })}
                    className={`rounded-md px-3 py-1.5 font-mono text-xs font-medium tabular-nums whitespace-nowrap transition-colors ${
                      settings.aspectRatio === opt.key
                        ? 'bg-white text-[#141413] shadow-2xs'
                        : 'text-[#686660] hover:text-[#141413]'
                    }`}
                    title={`${opt.label} ${opt.hint} frame`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Leica Vermilion Shutter Release */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleCycleTimer}
                  className={`flex h-11 items-center gap-1.5 rounded-xl border px-3 font-mono text-xs font-medium tabular-nums whitespace-nowrap transition-colors ${
                    settings.timerSeconds > 0
                      ? 'border-[#141413] bg-[#141413] text-white'
                      : 'border-[#E4E2DC] bg-[#F8F7F4] text-[#141413] hover:border-[#141413]'
                  }`}
                  title="Cycle self-timer countdown"
                >
                  <Timer className="h-3.5 w-3.5" />
                  <span>{settings.timerSeconds === 0 ? 'Timer Off' : `${settings.timerSeconds}s`}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShutterPress}
                  aria-label={
                    countdown !== null
                      ? 'Cancel self-timer countdown'
                      : cameraStatus === 'active'
                        ? 'Capture photo'
                        : 'Enable camera'
                  }
                  className="group relative flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#141413] bg-white p-1 transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92B2B]"
                >
                  <span
                    className={`flex h-full w-full items-center justify-center rounded-full transition-colors ${
                      countdown !== null
                        ? 'bg-[#141413] text-white'
                        : 'bg-[#D92B2B] group-hover:bg-[#B91C1C]'
                    }`}
                  >
                    {countdown !== null && <X className="h-5 w-5" />}
                  </span>
                </button>

                {/* Latest Lookbook Shot Shortcut */}
                <button
                  type="button"
                  onClick={onOpenLookbook}
                  className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] transition-colors hover:border-[#141413]"
                  title="Open Captured Lookbook"
                  aria-label={`Open Lookbook (${lookbookShots.length} shots)`}
                >
                  {latestShot ? (
                    <img
                      src={latestShot.dataUrl}
                      alt={latestShot.poseTitle}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-4 w-4 text-[#686660]" />
                  )}
                </button>
              </div>

              {/* Mirror Overlay & Mirror Camera Toggles */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ mirrorOverlay: !settings.mirrorOverlay })}
                  className={`flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-colors ${
                    settings.mirrorOverlay
                      ? 'border-[#141413] bg-[#141413] text-white'
                      : 'border-[#E4E2DC] bg-white text-[#141413] hover:bg-[#F8F7F4]'
                  }`}
                  title="Flip pose guide horizontally"
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" />
                  <span>Flip Guide</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ mirrorCamera: !settings.mirrorCamera })}
                  className={`flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-colors ${
                    settings.mirrorCamera
                      ? 'border-[#141413] bg-[#F8F7F4] text-[#141413]'
                      : 'border-[#E4E2DC] bg-white text-[#686660] hover:text-[#141413]'
                  }`}
                  title="Mirror live camera feed"
                >
                  <span>{settings.mirrorCamera ? 'Mirrored' : 'True Lens'}</span>
                </button>
              </div>
            </div>

            {/* Secondary Framing Sliders & Grid Controls Row */}
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Opacity Slider & Guide Ink */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-[#141413]">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#686660]" />
                    Guide Opacity
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5" role="group" aria-label="Guide line color">
                      {OVERLAY_COLORS.map((swatch) => (
                        <button
                          key={swatch.key}
                          type="button"
                          onClick={() => onUpdateSettings({ overlayColor: swatch.key })}
                          aria-label={`${swatch.label} guide ink`}
                          title={`${swatch.label} guide ink`}
                          className={`h-4 w-4 rounded-full border transition-transform ${
                            settings.overlayColor === swatch.key
                              ? 'scale-110 border-[#141413] ring-1 ring-[#141413] ring-offset-1'
                              : 'border-[#C8C5BC]'
                          }`}
                          style={{ backgroundColor: swatch.swatch }}
                        />
                      ))}
                    </div>
                    <span className="w-9 text-right font-mono tabular-nums text-[#686660]">
                      {Math.round(settings.overlayOpacity * 100)}%
                    </span>
                  </div>
                </div>
                <input
                  type="range"
                  min={15}
                  max={100}
                  step={5}
                  value={Math.round(settings.overlayOpacity * 100)}
                  onChange={(e) =>
                    onUpdateSettings({ overlayOpacity: Number(e.target.value) / 100 })
                  }
                  aria-label="Pose frame overlay opacity"
                  className="leica-slider h-5 w-full"
                />
              </div>

              {/* Composition Grid & Horizon Spirit Level */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-[#141413]">
                    <Grid3X3 className="h-3.5 w-3.5 text-[#686660]" />
                    Composition &amp; Level
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ showHorizon: !settings.showHorizon })}
                    className={`font-mono text-[11px] font-medium transition-colors ${
                      settings.showHorizon ? 'text-[#D92B2B]' : 'text-[#686660] hover:text-[#141413]'
                    }`}
                  >
                    Horizon {settings.showHorizon ? 'On' : 'Off'}
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-1 rounded-lg bg-[#EFECE6] p-1">
                  {GRID_OPTIONS.map((g) => (
                    <button
                      key={g.key}
                      type="button"
                      onClick={() => onUpdateSettings({ gridMode: g.key })}
                      className={`rounded-md py-1.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                        settings.gridMode === g.key
                          ? 'bg-white text-[#141413] shadow-2xs'
                          : 'text-[#686660] hover:text-[#141413]'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Quick Coaching Toggle */}
          <button
            type="button"
            onClick={() => setMobileCuesOpen((prev) => !prev)}
            className="flex items-center justify-between rounded-xl border border-[#E4E2DC] bg-white px-4 py-3 text-sm font-semibold text-[#141413] lg:hidden"
          >
            <span>Director&apos;s Cues · {activePose.title}</span>
            <span className="text-xs font-medium text-[#D92B2B]">
              {mobileCuesOpen ? 'Hide' : 'Read 4 Steps'}
            </span>
          </button>
        </div>

        {/* RIGHT PANEL: Director's Step-by-Step Coaching Cues */}
        <aside
          className={`order-3 rounded-2xl border border-[#E4E2DC] bg-white p-5 lg:sticky lg:top-24 ${
            mobileCuesOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-[#686660]">
                {activePose.groupSize} · {activePose.event}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold leading-tight text-[#141413]">
                {activePose.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onToggleFavorite(activePose.id)}
              aria-label={isFavorite ? 'Remove pose from favorites' : 'Save pose to favorites'}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                isFavorite
                  ? 'border-[#D92B2B]/30 bg-[#FEF2F2] text-[#D92B2B]'
                  : 'border-[#E4E2DC] bg-white text-[#686660] hover:border-[#141413] hover:text-[#141413]'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>

          <p className="mt-2.5 text-[13px] leading-relaxed text-[#4E4D48]">
            {activePose.subtitle}
          </p>

          {/* Reference Photo Thumbnail if available */}
          {activePose.referenceImage && (
            <div className="mt-4 overflow-hidden rounded-xl border border-[#E4E2DC] bg-[#EFECE6]">
              <img
                src={activePose.referenceImage}
                alt={`Editorial reference for ${activePose.title}`}
                referrerPolicy="no-referrer"
                className="h-44 w-full object-cover object-top"
              />
            </div>
          )}

          {/* Optical Recommendation Notes (Zero-pill unboxed metadata) */}
          <div className="mt-4 space-y-2 border-y border-[#E4E2DC] py-3.5 text-xs">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[#686660]">Location</span>
              <span className="text-right font-medium text-[#141413]">{activePose.location}</span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[#686660]">Optics</span>
              <span className="text-right font-medium text-[#141413]">{activePose.lensTip}</span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[#686660]">Light</span>
              <span className="text-right font-medium text-[#141413]">{activePose.lightingTip}</span>
            </div>
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[#686660]">Recommended Frame</span>
              <div className="flex items-center gap-2">
                <span className="font-mono font-medium tabular-nums text-[#141413]">
                  {activePose.recommendedAspect}
                </span>
                {settings.aspectRatio !== activePose.recommendedAspect && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ aspectRatio: activePose.recommendedAspect })
                    }
                    className="text-[11px] font-semibold text-[#D92B2B] hover:underline whitespace-nowrap"
                  >
                    Match
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Numbered 4-Step Coaching Cues */}
          <div className="mt-4">
            <h3 className="text-xs font-semibold tracking-tight text-[#141413]">
              Step-by-Step Direction
            </h3>
            <ol className="mt-3 space-y-3.5">
              {activePose.coachingSteps.map((step, idx) => (
                <li key={step.label} className="flex gap-3">
                  <span className="mt-0.5 font-mono text-xs font-medium tabular-nums text-[#D92B2B]">
                    0{idx + 1}.
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#141413]">{step.label}</p>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-[#4E4D48]">{step.cue}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </section>
  );
};
