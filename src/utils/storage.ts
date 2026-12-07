import type { LookbookShot, ViewfinderSettings } from '../types';
import { CURATED_POSES } from '../data/poses';

const FAVORITES_KEY = 'photogenic_favorites_v1';
const SETTINGS_KEY = 'photogenic_settings_v1';
const DB_NAME = 'photogenic_lookbook_db';
const DB_VERSION = 1;
const STORE_NAME = 'shots';

export const DEFAULT_VIEWFINDER_SETTINGS: ViewfinderSettings = {
  activePoseId: CURATED_POSES[0].id,
  aspectRatio: '4:5',
  overlayOpacity: 0.82,
  overlayColor: 'light',
  mirrorOverlay: false,
  mirrorCamera: true,
  gridMode: 'thirds',
  showHorizon: true,
  timerSeconds: 0,
  facingMode: 'user',
};

export function loadFavorites(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    if (!raw) return ['over-the-shoulder-glance', 'parisian-cafe-lean', 'coastal-walk-turn'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return ['over-the-shoulder-glance', 'parisian-cafe-lean'];
  }
}

export function saveFavorites(ids: string[]): void {
  try {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadViewfinderSettings(): ViewfinderSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_VIEWFINDER_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<ViewfinderSettings>;
    const poseExists = CURATED_POSES.some((p) => p.id === parsed.activePoseId);
    return {
      ...DEFAULT_VIEWFINDER_SETTINGS,
      ...parsed,
      activePoseId: poseExists && parsed.activePoseId ? parsed.activePoseId : DEFAULT_VIEWFINDER_SETTINGS.activePoseId,
    };
  } catch {
    return DEFAULT_VIEWFINDER_SETTINGS;
  }
}

export function saveViewfinderSettings(settings: ViewfinderSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

function openLookbookDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open lookbook database'));
  });
}

export async function loadLookbookShots(): Promise<LookbookShot[]> {
  try {
    const db = await openLookbookDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const shots = (req.result as LookbookShot[]).sort(
          (a, b) => new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime()
        );
        resolve(shots);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveLookbookShot(shot: LookbookShot): Promise<void> {
  try {
    const db = await openLookbookDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(shot);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Fallback gracefully to in-memory React state
  }
}

export async function deleteLookbookShot(id: string): Promise<void> {
  try {
    const db = await openLookbookDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Ignore error
  }
}
