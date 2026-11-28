export type TreeKind = 'classic' | 'snowy' | 'chubby' | 'white';
export type Backdrop = 'cream' | 'frost' | 'night' | 'linen';

export interface PlacedOrnament {
  id: string;
  /** key into ORNAMENTS */
  kind: string;
  /** position of the ornament's center, as a fraction (0..1) of the tree stage */
  x: number;
  y: number;
}

export interface Tree {
  id: string;
  name: string;
  kind: TreeKind;
  backdrop: Backdrop;
  ornaments: PlacedOrnament[];
  createdAt: number;
  updatedAt: number;
}

export interface Settings {
  snow: boolean;
  twinkle: boolean;
  sway: boolean;
  /** a santa-hat cat wanders by now and then */
  cat: boolean;
  /** a reindeer-antler puppy wanders by now and then */
  dog: boolean;
  sound: boolean;
  alwaysOnTop: boolean;
  launchAtStartup: boolean;
  /** tree size inside the fixed-size window, 0.6..1 */
  treeScale: number;
}

export interface AppData {
  version: 2;
  trees: Tree[];
  /** the single tree shown on the desktop */
  activeTreeId: string | null;
  settings: Settings;
}

export type WindowMode = 'idle' | 'edit';
export type Screen = 'edit' | 'gallery' | 'new' | 'settings';

export interface TreeApi {
  loadData(): Promise<unknown>;
  saveData(data: AppData): Promise<void>;
  setMode(mode: WindowMode): void;
  setHit(overInteractive: boolean): void;
  /** start following the cursor (grab offset inside the window), or stop with null */
  dragWindow(grab: { x: number; y: number } | null): void;
  applySettings(settings: Settings): void;
  onModeChanged(cb: (mode: WindowMode) => void): () => void;
  onNavigate(cb: (screen: Screen) => void): () => void;
  onCollapseRequest(cb: () => void): () => void;
}

declare global {
  interface Window {
    /** undefined when running in a plain browser (vite dev without electron) */
    treeApi?: TreeApi;
  }
}
