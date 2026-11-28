import { useEffect } from 'react';

/** Pointer travel (px) before a press becomes a window drag, so clicks and double-clicks still work. */
const THRESHOLD = 4;

/** Elements that keep their own pointer behavior instead of moving the window. */
const INTERACTIVE =
  'button, input, textarea, select, a, label, [contenteditable], .tile, .ornament.grab, [data-nodrag]';

/** True when the press landed on a native scrollbar of `el`. */
function onScrollbar(el: HTMLElement, e: PointerEvent) {
  const r = el.getBoundingClientRect();
  return e.clientX - r.left > el.clientLeft + el.clientWidth || e.clientY - r.top > el.clientTop + el.clientHeight;
}

/**
 * Drag the frameless window from any non-interactive spot. The main process
 * follows the OS cursor while dragging, so the window keeps up even when the
 * pointer briefly outruns it (no `-webkit-app-region`, which eats clicks).
 */
export function useWindowDrag() {
  useEffect(() => {
    const api = window.treeApi;
    if (!api) return;

    let press: { x: number; y: number } | null = null;
    let dragging = false;

    const stop = () => {
      press = null;
      if (dragging) api.dragWindow(null);
      dragging = false;
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const t = e.target as HTMLElement | null;
      if (!t || t.closest(INTERACTIVE) || onScrollbar(t, e)) return;
      press = { x: e.clientX, y: e.clientY };
    };
    const onMove = (e: PointerEvent) => {
      if (!press || dragging) return;
      if (Math.hypot(e.clientX - press.x, e.clientY - press.y) < THRESHOLD) return;
      dragging = true;
      // offset of the grab point inside the window, so it stays under the cursor
      api.dragWindow({ x: press.x, y: press.y });
      window.getSelection()?.removeAllRanges();
    };

    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    window.addEventListener('blur', stop);
    return () => {
      stop();
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      window.removeEventListener('blur', stop);
    };
  }, []);
}
