import type { Backdrop, TreeKind } from './types';

const pixel = import.meta.glob<string>('../assets/pixel/*.png', { eager: true, import: 'default' });

function byName(files: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(files).map(([file, url]) => [file.split('/').pop()!.replace('.png', ''), url]),
  );
}

const pixelUrls = byName(pixel);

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

/** sprites are 48px; draw at exactly 1x so no pixel rows get dropped */
const W = 48;
const ORNAMENT_LIST: Omit<OrnamentType, 'src'>[] = [
  { kind: 'bauble-red', label: '빨간 볼', category: '종', width: W },
  { kind: 'bauble-gold', label: '금빛 볼', category: '종', width: W },
  { kind: 'bauble-silver', label: '은빛 볼', category: '종', width: W },
  { kind: 'bauble-purple', label: '보랏빛 볼', category: '종', width: W },
  { kind: 'bauble-snow', label: '눈꽃 볼', category: '종', width: W },
  { kind: 'bauble-stripe', label: '줄무늬 볼', category: '종', width: W },
  { kind: 'bauble-candy', label: '사탕 줄무늬 볼', category: '종', width: W },
  { kind: 'bell-gold', label: '금빛 방울', category: '종', width: W },
  { kind: 'bell-silver', label: '은빛 종', category: '종', width: W },
  { kind: 'bell-red', label: '빨간 종', category: '종', width: W },
  { kind: 'bauble-green', label: '초록 볼', category: '종', width: W },
  { kind: 'bauble-heart', label: '하트 볼', category: '종', width: W },
  { kind: 'bell-double', label: '쌍방울', category: '종', width: W },
  { kind: 'gift-red', label: '빨간 선물', category: '선물', width: W },
  { kind: 'gift-green', label: '초록 선물', category: '선물', width: W },
  { kind: 'gift-blue', label: '파란 선물', category: '선물', width: W },
  { kind: 'gift-gold', label: '금빛 선물', category: '선물', width: W },
  { kind: 'gift-pink', label: '분홍 선물', category: '선물', width: W },
  { kind: 'gift-stack', label: '선물 더미', category: '선물', width: W },
  { kind: 'star-topper', label: '트리 별', category: '별', width: W },
  { kind: 'star-small', label: '작은 별', category: '별', width: W },
  { kind: 'moon', label: '초승달', category: '별', width: W },
  { kind: 'snowflake', label: '눈송이', category: '별', width: W },
  { kind: 'star-blue', label: '얼음 별', category: '별', width: W },
  { kind: 'shooting-star', label: '별똥별', category: '별', width: W },
  { kind: 'snowman', label: '눈사람', category: '친구들', width: W },
  { kind: 'reindeer', label: '루돌프', category: '친구들', width: W },
  { kind: 'santa', label: '산타', category: '친구들', width: W },
  { kind: 'santa-full', label: '산타 할아버지', category: '친구들', width: W },
  { kind: 'santa-cheer', label: '신난 산타', category: '친구들', width: W },
  { kind: 'santa-gift', label: '선물 든 산타', category: '친구들', width: W },
  { kind: 'penguin', label: '펭귄', category: '친구들', width: W },
  { kind: 'duck', label: '산타 오리', category: '친구들', width: W },
  { kind: 'soldier', label: '호두까기 병정', category: '친구들', width: W },
  { kind: 'polar-bear', label: '북극곰', category: '친구들', width: W },
  { kind: 'fox', label: '여우', category: '친구들', width: W },
  { kind: 'teddy-bear', label: '곰인형', category: '친구들', width: W },
  { kind: 'angel', label: '천사', category: '친구들', width: W },
  { kind: 'elf', label: '꼬마 요정', category: '친구들', width: W },
  { kind: 'owl', label: '산타 부엉이', category: '친구들', width: W },
  { kind: 'cane', label: '지팡이 사탕', category: '간식', width: W },
  { kind: 'gingerbread', label: '진저브레드', category: '간식', width: W },
  { kind: 'cookie-heart', label: '하트 쿠키', category: '간식', width: W },
  { kind: 'peppermint', label: '박하 사탕', category: '간식', width: W },
  { kind: 'candy', label: '포장 사탕', category: '간식', width: W },
  { kind: 'cupcake', label: '컵케이크', category: '간식', width: W },
  { kind: 'hot-cocoa', label: '코코아', category: '간식', width: W },
  { kind: 'macaron', label: '마카롱', category: '간식', width: W },
  { kind: 'donut', label: '도넛', category: '간식', width: W },
  { kind: 'stocking', label: '양말', category: '소품', width: W },
  { kind: 'holly', label: '호랑가시', category: '소품', width: W },
  { kind: 'candle', label: '촛불', category: '소품', width: W },
  { kind: 'pinecone', label: '솔방울', category: '소품', width: W },
  { kind: 'mitten', label: '벙어리장갑', category: '소품', width: W },
  { kind: 'wreath', label: '리스', category: '소품', width: W },
  { kind: 'lantern', label: '등불', category: '소품', width: W },
  { kind: 'mistletoe', label: '겨우살이', category: '소품', width: W },
  { kind: 'snow-globe', label: '스노우볼', category: '소품', width: W },
];

export const ORNAMENTS: OrnamentType[] = ORNAMENT_LIST.map((o) => ({ ...o, src: pixelUrls[o.kind] }));

// Kinds from earlier versions (test assets / v1 props) mapped onto the new set
// so existing saved trees keep their decorations.
const ALIASES: Record<string, string> = {
  bauble: 'bauble-red', bell: 'bell-gold', star: 'star-topper', gift: 'gift-red',
};
const LEGACY_PREFIX: [RegExp, string][] = [
  [/^v1-bell/, 'bell-gold'], [/^v1-gift/, 'gift-red'], [/^v1-star/, 'star-small'],
  [/^v1-snowman/, 'snowman'], [/^v1-santa/, 'santa'], [/^v1-deer/, 'reindeer'],
  [/^v1-duck/, 'duck'], [/^v1-cane/, 'cane'], [/^v1-pepper/, 'peppermint'],
  [/^v1-candle/, 'candle'], [/^v1-sock/, 'stocking'], [/^v1-/, 'bauble-red'],
];
function resolveKind(kind: string): string {
  return ALIASES[kind] ?? LEGACY_PREFIX.find(([re]) => re.test(kind))?.[1] ?? kind;
}

const ORNAMENT_BY_KIND = new Map(ORNAMENTS.map((o) => [o.kind, o]));
export const ornamentType = (kind: string) =>
  ORNAMENT_BY_KIND.get(kind) ?? ORNAMENT_BY_KIND.get(resolveKind(kind));
