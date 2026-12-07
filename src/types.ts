export type AppView = 'viewfinder' | 'library' | 'trending' | 'lookbook';

export type EventCategory =
  | 'Weddings & Galas'
  | 'Street & Travel'
  | 'Portraits'
  | 'Fashion Editorial'
  | 'Cafés & Lifestyle'
  | 'Night Out';

export type LocationCategory =
  | 'Urban Architecture'
  | 'Beach & Sunset'
  | 'Indoor Window'
  | 'Café Table'
  | 'Stairs & Balconies'
  | 'Studio Wall';

export type GroupSize = 'Solo' | 'Couple' | 'Trio' | 'Group 4+';

export type PoseDifficulty = 'Effortless' | 'Intermediate' | 'Editorial';

export type AspectRatioKey = '4:5' | '9:16' | '3:2';

export type GridMode = 'none' | 'thirds' | 'golden' | 'crosshair';

export type OverlayColor = 'light' | 'vermilion' | 'gold';

export type TimerOption = 0 | 3 | 5 | 10;

export type PoseFrameKey =
  | 'over-shoulder'
  | 'cafe-lean'
  | 'couple-sunset'
  | 'trio-triangle'
  | 'gala-portrait'
  | 'urban-stride'
  | 'window-chin'
  | 'staircase-drop'
  | 'couple-embrace'
  | 'couple-editorial-gap'
  | 'group-four-stagger'
  | 'group-four-walk'
  | 'trio-candid-lean'
  | 'wall-arch-lean'
  | 'night-flash-tilt'
  | 'balcony-profile'
  | 'power-seated-stool'
  | 'beach-silhouette-sway';

export interface CoachingStep {
  label: string;
  cue: string;
}

export interface PoseItem {
  id: string;
  indexLabel: string;
  title: string;
  subtitle: string;
  event: EventCategory;
  location: LocationCategory;
  groupSize: GroupSize;
  isTrending: boolean;
  trendingNote?: string;
  difficulty: PoseDifficulty;
  recommendedAspect: AspectRatioKey;
  lensTip: string;
  lightingTip: string;
  coachingSteps: CoachingStep[];
  frameKey: PoseFrameKey;
  referenceImage?: string;
}

export interface ViewfinderSettings {
  activePoseId: string;
  aspectRatio: AspectRatioKey;
  overlayOpacity: number;
  overlayColor: OverlayColor;
  mirrorOverlay: boolean;
  mirrorCamera: boolean;
  gridMode: GridMode;
  showHorizon: boolean;
  timerSeconds: TimerOption;
  facingMode: 'user' | 'environment';
}

export interface LookbookShot {
  id: string;
  dataUrl: string;
  poseId: string;
  poseTitle: string;
  frameKey: PoseFrameKey;
  aspectRatio: AspectRatioKey;
  event: EventCategory;
  location: LocationCategory;
  groupSize: GroupSize;
  capturedAt: string;
  mirroredOverlay: boolean;
}
