import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppData, PlacedOrnament, Settings, Tree, TreeKind, Backdrop } from './types';

export const DEFAULT_SETTINGS: Settings = {
  snow: true,
  twinkle: true,
  sway: true,
  cat: true,
  dog: true,
  sound: false,
  alwaysOnTop: false,
  launchAtStartup: false,
  treeScale: 1,
};

/** Older saves allowed up to 150%; the window no longer grows, so cap at 100%. */
function clampSettings(s: Settings): Settings {
  return { ...s, treeScale: Math.min(1, Math.max(0.6, Number(s.treeScale) || 1)) };
}

const BROWSER_KEY = 'tree-deco-data';
const LEGACY_KEY = 'save';

export const uid = () => crypto.randomUUID();

export function newTree(name: string, kind: TreeKind, backdrop: Backdrop): Tree {
  const now = Date.now();
  return { id: uid(), name, kind, backdrop, ornaments: [], createdAt: now, updatedAt: now };
}

function emptyData(): AppData {
  const tree = newTree('나의 첫 트리', 'classic', 'cream');
  return { version: 2, trees: [tree], activeTreeId: tree.id, settings: { ...DEFAULT_SETTINGS } };
}

/**
 * v1 stored `[{ name, x, y }]` in localStorage, in window pixels of a 400px-wide window
 * whose tree image started 25px from the top. Map that onto the new stage roughly.
 */
function migrateLegacy(): Tree | null {
  try {
    const raw = localStorage.getItem(LEGACY_KEY);
    if (!raw) return null;
    const old = JSON.parse(raw) as { name: string; x: number; y: number }[];
    if (!Array.isArray(old) || old.length === 0) return null;
    const tree = newTree('예전에 꾸민 트리', 'classic', 'cream');
    tree.ornaments = old.map<PlacedOrnament>((o) => ({
      id: uid(),
      kind: `v1-${o.name}`,
      x: Math.min(1, Math.max(0, (o.x + 16) / 400)),
      y: Math.min(1, Math.max(0, (o.y - 25 + 16) / 400)),
    }));
    return tree;
  } catch {
    return null;
  }
}

function normalize(raw: unknown): AppData {
  const d = raw as Partial<AppData> | null;
  if (!d || d.version !== 2 || !Array.isArray(d.trees)) {
    const data = emptyData();
    const legacy = migrateLegacy();
    if (legacy) {
      data.trees = [legacy];
      data.activeTreeId = legacy.id;
    }
    return data;
  }
  const trees = d.trees;
  const activeTreeId = trees.some((t) => t.id === d.activeTreeId) ? d.activeTreeId! : trees[0]?.id ?? null;
  return { version: 2, trees, activeTreeId, settings: clampSettings({ ...DEFAULT_SETTINGS, ...d.settings }) };
}

async function load(): Promise<AppData> {
  if (window.treeApi) return normalize(await window.treeApi.loadData());
  try {
    return normalize(JSON.parse(localStorage.getItem(BROWSER_KEY) ?? 'null'));
  } catch {
    return normalize(null);
  }
}

function persist(data: AppData) {
  if (window.treeApi) return void window.treeApi.saveData(data);
  try {
    localStorage.setItem(BROWSER_KEY, JSON.stringify(data));
  } catch {
    /* browser preview only */
  }
}

/** App-wide state with debounced auto-save. */
export function useAppData() {
  const [data, setData] = useState<AppData | null>(null);
  const saveTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    load().then(setData);
  }, []);

  useEffect(() => {
    if (!data) return;
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => persist(data), 250);
  }, [data]);

  // Flush on close so the last change is never lost.
  useEffect(() => {
    const flush = () => data && persist(data);
    window.addEventListener('beforeunload', flush);
    return () => window.removeEventListener('beforeunload', flush);
  }, [data]);

  const update = useCallback((fn: (d: AppData) => AppData) => {
    setData((d) => (d ? fn(d) : d));
  }, []);

  return { data, update };
}

// ---------- pure helpers for updating AppData ----------

export function updateTree(d: AppData, id: string, fn: (t: Tree) => Tree): AppData {
  return { ...d, trees: d.trees.map((t) => (t.id === id ? { ...fn(t), updatedAt: Date.now() } : t)) };
}

export function removeTree(d: AppData, id: string): AppData {
  let trees = d.trees.filter((t) => t.id !== id);
  if (trees.length === 0) trees = [newTree('나의 트리', 'classic', 'cream')];
  const activeTreeId = d.activeTreeId === id ? trees[0].id : d.activeTreeId;
  return { ...d, trees, activeTreeId };
}

export function duplicateTree(d: AppData, id: string): AppData {
  const src = d.trees.find((t) => t.id === id);
  if (!src) return d;
  const now = Date.now();
  const copy: Tree = {
    ...src,
    id: uid(),
    name: `${src.name} (복사본)`,
    ornaments: src.ornaments.map((o) => ({ ...o, id: uid() })),
    createdAt: now,
    updatedAt: now,
  };
  return { ...d, trees: [copy, ...d.trees] };
}
