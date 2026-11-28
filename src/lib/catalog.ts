import type { Backdrop, TreeKind } from './types';

const pixel = import.meta.glob<string>('../assets/pixel/*.png', { eager: true, import: 'default' });
const props = import.meta.glob<string>('../assets/props/*.png', { eager: true, import: 'default' });

function byName(files: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(files).map(([file, url]) => [file.split('/').pop()!.replace('.png', ''), url]),
  );
}

const pixelUrls = byName(pixel);
const propUrls = byName(props);

// ---------- trees ----------

export interface TreeType {
  kind: TreeKind;
  label: string;
  src: string;
}

export const TREE_TYPES: TreeType[] = [
  { kind: 'classic', label: '전나무', src: pixelUrls['tree-classic'] },
  { kind: 'snowy', label: '눈꽃 소나무', src: pixelUrls['tree-snowy'] },
  { kind: 'chubby', label: '통통 트리', src: pixelUrls['tree-chubby'] },
  { kind: 'white', label: '화이트 트리', src: pixelUrls['tree-white'] },
];

export const treeType = (kind: TreeKind): TreeType =>
  TREE_TYPES.find((t) => t.kind === kind) ?? TREE_TYPES[0];

// ---------- backdrops (edit screen only; idle is always transparent) ----------

export const BACKDROPS: { id: Backdrop; label: string; color: string }[] = [
  { id: 'cream', label: '크림', color: '#F7E3C0' },
  { id: 'frost', label: '서리', color: '#E7EEF0' },
  { id: 'night', label: '밤', color: '#2B1A14' },
  { id: 'linen', label: '리넨', color: '#F3E9DA' },
];

export const backdropColor = (id: Backdrop) =>
  BACKDROPS.find((b) => b.id === id)?.color ?? BACKDROPS[0].color;

// ---------- ornaments ----------

export type Category = '종' | '선물' | '별' | '친구들' | '간식' | '소품';
export const CATEGORIES: ('전체' | Category)[] = ['전체', '종', '선물', '별', '친구들', '간식', '소품'];

export interface OrnamentType {
  kind: string;
  label: string;
  category: Category;
  src: string;
  /** display width in px on a 100%-scale tree stage */
  width: number;
}

const NEW_ORNAMENTS: Omit<OrnamentType, 'src'>[] = [
  { kind: 'bauble', label: '빨간 볼', category: '종', width: 36 },
  { kind: 'bell', label: '금빛 종', category: '종', width: 40 },
  { kind: 'star', label: '미니 트리', category: '별', width: 40 },
  { kind: 'gift', label: '선물상자', category: '선물', width: 40 },
  { kind: 'stocking', label: '양말', category: '소품', width: 36 },
  { kind: 'snowman', label: '눈사람', category: '친구들', width: 44 },
  { kind: 'cane', label: '지팡이 사탕', category: '간식', width: 36 },
  { kind: 'gingerbread', label: '진저브레드', category: '간식', width: 38 },
];

// Legacy hand-drawn props from v1, kept so old decorations still have something to show.
const LEGACY_WIDTH: Record<string, number> = { candle: 20, sock2: 25, sock3: 28 };
const LEGACY_CATEGORY: [RegExp, Category, string][] = [
  [/^bell/, '종', '오너먼트'],
  [/^gift/, '선물', '선물'],
  [/^star/, '별', '별'],
  [/^(snowman|santa|deer|duck)/, '친구들', '친구'],
  [/^(cane|pepper)/, '간식', '사탕'],
];

function legacyOrnament(name: string, src: string): OrnamentType {
  const match = LEGACY_CATEGORY.find(([re]) => re.test(name));
  const width = LEGACY_WIDTH[name] ?? LEGACY_WIDTH[name.replace(/\d+$/, '')] ?? 32;
  return {
    kind: `v1-${name}`,
    label: match ? `${match[2]} ${name.replace(/\D/g, '')}` : name,
    category: match ? match[1] : '소품',
    src,
    width,
  };
}

export const ORNAMENTS: OrnamentType[] = [
  ...NEW_ORNAMENTS.map((o) => ({ ...o, src: pixelUrls[o.kind] })),
  ...Object.entries(propUrls)
    .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    .map(([name, src]) => legacyOrnament(name, src)),
];

const ORNAMENT_BY_KIND = new Map(ORNAMENTS.map((o) => [o.kind, o]));
export const ornamentType = (kind: string) => ORNAMENT_BY_KIND.get(kind);
