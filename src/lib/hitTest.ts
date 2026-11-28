/** Alpha maps of decoded images, keyed by src. `null` = unreadable, treat as solid. */
const alphaCache = new Map<string, { data: Uint8ClampedArray; w: number; h: number } | null>();

function alphaMap(img: HTMLImageElement) {
  if (alphaCache.has(img.src)) return alphaCache.get(img.src)!;
  if (!img.complete || !img.naturalWidth) return null; // not loaded yet; don't cache
  let map: { data: Uint8ClampedArray; w: number; h: number } | null = null;
  try {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const ctx = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', {
      willReadFrequently: true,
    });
    if (ctx) {
      ctx.drawImage(img, 0, 0);
      map = { data: ctx.getImageData(0, 0, w, h).data, w, h };
    }
  } catch {
    map = null;
  }
  alphaCache.set(img.src, map);
  return map;
}

/** Is the pixel under client point (x, y) visibly painted? Handles `object-fit: contain`. */
export function opaqueAt(img: HTMLImageElement, x: number, y: number) {
  const map = alphaMap(img);
  if (!map) return true;
  const r = img.getBoundingClientRect();
  const k = Math.min(r.width / map.w, r.height / map.h);
  const left = r.left + (r.width - map.w * k) / 2;
  const top = r.top + (r.height - map.h * k) / 2;
  const px = Math.floor((x - left) / k);
  const py = Math.floor((y - top) / k);
  // a 1px slack ring makes thin pixel edges easier to grab
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const ix = px + dx;
      const iy = py + dy;
      if (ix < 0 || iy < 0 || ix >= map.w || iy >= map.h) continue;
      if (map.data[(iy * map.w + ix) * 4 + 3] > 24) return true;
    }
  return false;
}

/**
 * Idle hit test: only visibly painted parts of `[data-hit]` elements count, so
 * clicks on the transparent area around the tree fall through to the desktop.
 */
export function visibleHitAt(x: number, y: number) {
  for (const el of document.elementsFromPoint(x, y)) {
    if (!(el instanceof HTMLElement) || !el.closest('[data-hit]')) continue;
    if (getComputedStyle(el).opacity === '0') continue;
    if (el instanceof HTMLImageElement) {
      if (opaqueAt(el, x, y)) return true;
      continue; // transparent pixel: look at what's underneath (e.g. tree under an ornament)
    }
    if (el.classList.contains('tree-stage')) {
      // .tree-img has pointer-events: none, so it never shows up in elementsFromPoint; test it directly
      const img = el.querySelector<HTMLImageElement>('.tree-img');
      if (img && opaqueAt(img, x, y)) return true;
      continue;
    }
    if (el.classList.contains('top-tree')) continue; // empty box around the stage
    return true;
  }
  return false;
}
