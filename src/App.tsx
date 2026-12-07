import { useCallback, useEffect, useState } from 'react';
import type { AppView, LookbookShot, PoseItem, ViewfinderSettings } from './types';
import {
  deleteLookbookShot,
  loadFavorites,
  loadLookbookShots,
  loadViewfinderSettings,
  saveFavorites,
  saveLookbookShot,
  saveViewfinderSettings,
} from './utils/storage';
import { ViewfinderStudio } from './components/ViewfinderStudio';
import { PoseLibraryView } from './components/PoseLibraryView';
import { LookbookGalleryView } from './components/LookbookGalleryView';
import { PoseDetailModal } from './components/PoseDetailModal';

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'viewfinder', label: 'Viewfinder' },
  { id: 'library', label: 'Pose Library' },
  { id: 'trending', label: 'Trending' },
  { id: 'lookbook', label: 'Lookbook' },
];

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('viewfinder');
  const [settings, setSettings] = useState<ViewfinderSettings>(() => loadViewfinderSettings());
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => loadFavorites());
  const [lookbookShots, setLookbookShots] = useState<LookbookShot[]>([]);
  const [detailPose, setDetailPose] = useState<PoseItem | null>(null);
  const [cameraLaunchSignal, setCameraLaunchSignal] = useState<number>(0);

  useEffect(() => {
    let mounted = true;
    loadLookbookShots().then((shots) => {
      if (mounted) setLookbookShots(shots);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleUpdateSettings = useCallback((patch: Partial<ViewfinderSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveViewfinderSettings(next);
      return next;
    });
  }, []);

  const handleToggleFavorite = useCallback((poseId: string) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(poseId);
      const next = exists ? prev.filter((id) => id !== poseId) : [...prev, poseId];
      saveFavorites(next);
      return next;
    });
  }, []);

  const handleCaptureShot = useCallback((shot: LookbookShot) => {
    setLookbookShots((prev) => [shot, ...prev]);
    saveLookbookShot(shot);
  }, []);

  const handleDeleteShot = useCallback((id: string) => {
    setLookbookShots((prev) => prev.filter((shot) => shot.id !== id));
    deleteLookbookShot(id);
  }, []);

  const handleLoadPoseInViewfinder = useCallback(
    (pose: PoseItem) => {
      handleUpdateSettings({
        activePoseId: pose.id,
        aspectRatio: pose.recommendedAspect,
      });
      setDetailPose(null);
      setActiveView('viewfinder');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [handleUpdateSettings]
  );

  const handlePrimaryHeaderAction = () => {
    if (activeView !== 'viewfinder') {
      setActiveView('viewfinder');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setCameraLaunchSignal((n) => n + 1);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F4] text-[#141413]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-[#E4E2DC] bg-[#F8F7F4]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('viewfinder')}
            className="font-serif text-2xl font-semibold tracking-tight text-[#141413] whitespace-nowrap shrink-0 focus-visible:outline-none"
          >
            Photogenic
          </button>

          {/* Zone 2: 4 Concise Single-Line Navigation Links */}
          <nav
            className="hidden items-center gap-7 md:flex"
            aria-label="Primary studio navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-[#141413]' : 'text-[#686660] hover:text-[#141413]'
                  }`}
                >
                  <span>
                    {item.label}
                    {item.id === 'lookbook' && lookbookShots.length > 0
                      ? ` (${lookbookShots.length})`
                      : ''}
                  </span>
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#D92B2B]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handlePrimaryHeaderAction}
              className="h-10 rounded-xl bg-[#D92B2B] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#B91C1C] whitespace-nowrap shrink-0"
            >
              {activeView === 'viewfinder' ? 'Start Camera' : 'Open Viewfinder'}
            </button>
          </div>
        </div>

        {/* Compact Mobile Navigation Strip */}
        <nav
          className="flex items-center justify-around border-t border-[#E4E2DC] bg-white px-2 py-1.5 md:hidden"
          aria-label="Mobile studio navigation"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active ? 'bg-[#EFECE6] text-[#141413]' : 'text-[#686660]'
                }`}
              >
                {item.label}
                {item.id === 'lookbook' && lookbookShots.length > 0
                  ? ` (${lookbookShots.length})`
                  : ''}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Studio Content */}
      <main className="flex-1">
        {activeView === 'viewfinder' && (
          <ViewfinderStudio
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
            lookbookShots={lookbookShots}
            onCaptureShot={handleCaptureShot}
            onOpenLookbook={() => setActiveView('lookbook')}
            autoStartSignal={cameraLaunchSignal}
          />
        )}

        {(activeView === 'library' || activeView === 'trending') && (
          <PoseLibraryView
            mode={activeView}
            favoriteIds={favoriteIds}
            activePoseId={settings.activePoseId}
            onToggleFavorite={handleToggleFavorite}
            onSelectPoseDetail={setDetailPose}
            onLoadInViewfinder={handleLoadPoseInViewfinder}
          />
        )}

        {activeView === 'lookbook' && (
          <LookbookGalleryView
            shots={lookbookShots}
            onDeleteShot={handleDeleteShot}
            onOpenViewfinder={() => setActiveView('viewfinder')}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="mt-12 border-t border-[#E4E2DC] bg-[#F8F7F4]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 px-4 py-6 text-xs text-[#686660] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-serif text-base font-semibold text-[#141413]">Photogenic</span>
            <span aria-hidden="true">·</span>
            <span>Live Posing Frame &amp; Curated Photography Studio</span>
          </div>
          <div className="flex items-center gap-5">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveView(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="transition-colors hover:text-[#141413] whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </footer>

      {/* Pose Detail Modal */}
      <PoseDetailModal
        pose={detailPose}
        isFavorite={detailPose ? favoriteIds.includes(detailPose.id) : false}
        onClose={() => setDetailPose(null)}
        onToggleFavorite={handleToggleFavorite}
        onLoadInViewfinder={handleLoadPoseInViewfinder}
      />
    </div>
  );
}
