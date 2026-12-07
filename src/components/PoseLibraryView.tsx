import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Camera, Heart, Search, SlidersHorizontal, X } from 'lucide-react';
import type { EventCategory, GroupSize, LocationCategory, PoseItem } from '../types';
import {
  CURATED_POSES,
  EVENT_CATEGORIES,
  GROUP_SIZES,
  LOCATION_CATEGORIES,
} from '../data/poses';
import { PoseSvgOverlay } from './PoseSvgOverlay';

interface PoseLibraryViewProps {
  mode: 'library' | 'trending';
  favoriteIds: string[];
  activePoseId: string;
  onToggleFavorite: (poseId: string) => void;
  onSelectPoseDetail: (pose: PoseItem) => void;
  onLoadInViewfinder: (pose: PoseItem) => void;
}

interface PoseCardProps {
  pose: PoseItem;
  isFavorite: boolean;
  isActive: boolean;
  featured?: boolean;
  onToggleFavorite: (poseId: string) => void;
  onInspect: (pose: PoseItem) => void;
  onLoad: (pose: PoseItem) => void;
}

const PoseCard: React.FC<PoseCardProps> = ({
  pose,
  isFavorite,
  isActive,
  featured = false,
  onToggleFavorite,
  onInspect,
  onLoad,
}) => {
  const [imgError, setImgError] = useState(false);
  const showPhoto = Boolean(pose.referenceImage && !imgError);

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-white transition-colors ${
        isActive ? 'border-[#141413]' : 'border-[#E4E2DC] hover:border-[#BDBAB2]'
      } ${featured ? 'lg:col-span-2 lg:grid lg:grid-cols-[1.15fr_1fr]' : ''}`}
    >
      {/* Visual Frame */}
      <div
        onClick={() => onInspect(pose)}
        className={`relative cursor-pointer overflow-hidden bg-[#111111] ${
          featured ? 'aspect-[4/3] lg:aspect-auto lg:h-full' : 'aspect-[4/5]'
        }`}
      >
        {showPhoto ? (
          <>
            <img
              src={pose.referenceImage}
              alt={`${pose.title} — ${pose.event} posing reference`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />
            {/* Subtle SVG blueprint preview on hover */}
            <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <PoseSvgOverlay
                frameKey={pose.frameKey}
                color="light"
                opacity={0.78}
                className="h-full w-full p-4"
              />
            </div>
          </>
        ) : (
          <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-b from-[#1B1B1A] to-[#111111] p-6">
            <PoseSvgOverlay
              frameKey={pose.frameKey}
              color={isActive ? 'vermilion' : 'light'}
              opacity={0.9}
              className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </div>
        )}

        {/* Top-left frame number readout */}
        <span className="pointer-events-none absolute left-3.5 top-3.5 font-mono text-[11px] font-medium tabular-nums text-white/85 drop-shadow-xs">
          {pose.indexLabel} · {pose.recommendedAspect}
        </span>

        {/* Favorite Toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(pose.id);
          }}
          aria-label={isFavorite ? `Remove ${pose.title} from favorites` : `Save ${pose.title}`}
          className={`absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-xs transition-colors ${
            isFavorite
              ? 'bg-[#D92B2B] text-white'
              : 'bg-black/45 text-white/90 hover:bg-black/75'
          }`}
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Editorial Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="text-xs text-[#686660]">
            {pose.groupSize} · {pose.event} · {pose.location}
          </p>
          <button
            type="button"
            onClick={() => onInspect(pose)}
            className="mt-1.5 text-left focus-visible:outline-none"
          >
            <h3
              className={`font-serif font-semibold leading-snug text-[#141413] transition-colors group-hover:text-[#D92B2B] ${
                featured ? 'text-3xl' : 'text-2xl'
              }`}
            >
              {pose.title}
            </h3>
          </button>
          <p className="mt-2 text-sm leading-relaxed text-[#4E4D48]">{pose.subtitle}</p>

          {featured && (
            <div className="mt-4 space-y-2 border-t border-[#E4E2DC] pt-4 text-xs text-[#4E4D48]">
              {pose.coachingSteps.slice(0, 2).map((step, i) => (
                <p key={step.label} className="leading-relaxed">
                  <span className="mr-1.5 font-mono font-medium text-[#D92B2B]">0{i + 1}.</span>
                  <strong className="font-semibold text-[#141413]">{step.label}:</strong> {step.cue}
                </p>
              ))}
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E4E2DC] pt-4">
          <button
            type="button"
            onClick={() => onInspect(pose)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#141413] transition-colors hover:text-[#D92B2B] whitespace-nowrap"
          >
            <span>Coaching Cues</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onLoad(pose)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#141413] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#D92B2B] whitespace-nowrap"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>{isActive ? 'Open Active Frame' : 'Load Frame'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};

export const PoseLibraryView: React.FC<PoseLibraryViewProps> = ({
  mode,
  favoriteIds,
  activePoseId,
  onToggleFavorite,
  onSelectPoseDetail,
  onLoadInViewfinder,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedEvent, setSelectedEvent] = useState<EventCategory | 'all'>('all');
  const [selectedLocation, setSelectedLocation] = useState<LocationCategory | 'all'>('all');
  const [selectedGroup, setSelectedGroup] = useState<GroupSize | 'all'>('all');
  const [onlyFavorites, setOnlyFavorites] = useState<boolean>(false);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedEvent !== 'all' ||
    selectedLocation !== 'all' ||
    selectedGroup !== 'all' ||
    onlyFavorites;

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedEvent('all');
    setSelectedLocation('all');
    setSelectedGroup('all');
    setOnlyFavorites(false);
  };

  const displayedPoses = useMemo(() => {
    const base = mode === 'trending' ? CURATED_POSES.filter((p) => p.isTrending) : CURATED_POSES;

    if (mode === 'trending') return base;

    const q = searchQuery.trim().toLowerCase();
    return base.filter((pose) => {
      if (selectedEvent !== 'all' && pose.event !== selectedEvent) return false;
      if (selectedLocation !== 'all' && pose.location !== selectedLocation) return false;
      if (selectedGroup !== 'all' && pose.groupSize !== selectedGroup) return false;
      if (onlyFavorites && !favoriteIds.includes(pose.id)) return false;
      if (q) {
        const haystack =
          `${pose.title} ${pose.subtitle} ${pose.event} ${pose.location} ${pose.groupSize}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    mode,
    searchQuery,
    selectedEvent,
    selectedLocation,
    selectedGroup,
    onlyFavorites,
    favoriteIds,
  ]);

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Editorial Section Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E4E2DC] pb-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#686660]">
            {mode === 'trending'
              ? 'Curated Editorial Selection · 2026'
              : 'Complete Posing Monograph · Solo, Couple & Group Frames'}
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-[#141413] sm:text-5xl">
            {mode === 'trending' ? 'Trending Poses Now' : 'Curated Pose Library'}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#4E4D48] sm:text-base">
            {mode === 'trending'
              ? 'Six high-impact model frames chosen for natural posture, strong architectural lines, and effortless first-take framing.'
              : 'Filter by occasion, location, or group size to load precision body-framing silhouettes directly onto your live camera.'}
          </p>
        </div>
        <div className="font-mono text-xs tabular-nums text-[#686660]">
          Showing {displayedPoses.length} {displayedPoses.length === 1 ? 'frame' : 'frames'}
        </div>
      </div>

      {/* Multi-Axis Filter Bar (Library Mode) */}
      {mode === 'library' && (
        <div className="mt-6 rounded-2xl border border-[#E4E2DC] bg-white p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
            {/* Search */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#686660]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search poses, events, or locations..."
                className="h-11 w-full rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] pl-10 pr-9 text-sm text-[#141413] placeholder:text-[#8A8780] focus:border-[#141413] focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#686660] hover:text-[#141413]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Event Dropdown */}
            <label className="flex items-center gap-2 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] px-3">
              <span className="text-xs font-medium text-[#686660] whitespace-nowrap">Event</span>
              <select
                value={selectedEvent}
                onChange={(e) => setSelectedEvent(e.target.value as EventCategory | 'all')}
                className="h-11 bg-transparent pr-2 text-xs font-semibold text-[#141413] focus:outline-none"
              >
                <option value="all">All Events</option>
                {EVENT_CATEGORIES.map((ev) => (
                  <option key={ev} value={ev}>
                    {ev}
                  </option>
                ))}
              </select>
            </label>

            {/* Location Dropdown */}
            <label className="flex items-center gap-2 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] px-3">
              <span className="text-xs font-medium text-[#686660] whitespace-nowrap">Location</span>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value as LocationCategory | 'all')}
                className="h-11 bg-transparent pr-2 text-xs font-semibold text-[#141413] focus:outline-none"
              >
                <option value="all">All Locations</option>
                {LOCATION_CATEGORIES.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </label>

            {/* Saved Toggle */}
            <button
              type="button"
              onClick={() => setOnlyFavorites((prev) => !prev)}
              className={`flex h-11 items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold whitespace-nowrap transition-colors ${
                onlyFavorites
                  ? 'border-[#D92B2B] bg-[#D92B2B] text-white'
                  : 'border-[#E4E2DC] bg-white text-[#141413] hover:border-[#141413]'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${onlyFavorites ? 'fill-current' : ''}`} />
              <span>Saved ({favoriteIds.length})</span>
            </button>
          </div>

          {/* Group Size Segmented Row */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E2DC] pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs font-medium text-[#686660]">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Group Size
              </span>
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EFECE6] p-1">
                <button
                  type="button"
                  onClick={() => setSelectedGroup('all')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    selectedGroup === 'all'
                      ? 'bg-white text-[#141413] shadow-2xs'
                      : 'text-[#686660] hover:text-[#141413]'
                  }`}
                >
                  All Sizes
                </button>
                {GROUP_SIZES.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedGroup(size)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      selectedGroup === size
                        ? 'bg-white text-[#141413] shadow-2xs'
                        : 'text-[#686660] hover:text-[#141413]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-semibold text-[#D92B2B] hover:underline whitespace-nowrap"
              >
                Reset all filters
              </button>
            )}
          </div>
        </div>
      )}

      {/* Editorial Grid */}
      {displayedPoses.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#E4E2DC] bg-white px-6 py-16 text-center">
          <h2 className="font-serif text-2xl font-semibold text-[#141413]">
            No pose frames match these filters
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#686660]">
            Try broadening your event, location, or group size selection to explore the full
            curated posing catalog.
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="mt-5 inline-flex h-10 items-center rounded-xl bg-[#141413] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#D92B2B]"
          >
            Show all {CURATED_POSES.length} frames
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayedPoses.map((pose, index) => (
            <PoseCard
              key={pose.id}
              pose={pose}
              isFavorite={favoriteIds.includes(pose.id)}
              isActive={pose.id === activePoseId}
              featured={mode === 'trending' && index === 0}
              onToggleFavorite={onToggleFavorite}
              onInspect={onSelectPoseDetail}
              onLoad={onLoadInViewfinder}
            />
          ))}
        </div>
      )}
    </section>
  );
};
