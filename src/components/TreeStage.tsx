import { forwardRef, type PointerEvent as ReactPointerEvent } from 'react';
import { ornamentType, treeType } from '../lib/catalog';
import type { PlacedOrnament, Tree } from '../lib/types';

export const STAGE_W = 320;
export const STAGE_H = 340;

// Fairy-light positions as fractions of the stage, roughly following the tree cone.
const LIGHTS: [number, number][] = [
  [0.5, 0.22], [0.42, 0.32], [0.58, 0.36], [0.36, 0.45], [0.53, 0.48], [0.66, 0.5],
  [0.3, 0.58], [0.46, 0.61], [0.62, 0.63], [0.72, 0.66], [0.26, 0.7], [0.4, 0.73],
  [0.56, 0.75], [0.7, 0.77],
];
const LIGHT_COLORS = ['#FFD27A', '#FF6B5E', '#8FD3FF', '#FFF4E0', '#B6F28A'];

// Stable pseudo-random sway timing per ornament, so ornaments drift out of sync
// without re-randomizing on every render.
function swayTiming(id: string) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  const r1 = ((h >>> 0) % 1000) / 1000;
  const r2 = ((h >>> 10) % 1000) / 1000;
  return {
    animationDuration: `${(5 + r1 * 4).toFixed(2)}s`,
    animationDelay: `-${(r2 * 9).toFixed(2)}s`,
  };
}

interface Props {
  tree: Tree;
  scale?: number;
  twinkle?: boolean;
  sway?: boolean;
  /** id of an ornament being dragged (rendered faded) */
  draggingId?: string | null;
  onOrnamentPointerDown?: (o: PlacedOrnament, e: ReactPointerEvent) => void;
  className?: string;
}

const TreeStage = forwardRef<HTMLDivElement, Props>(function TreeStage(
  { tree, scale = 1, twinkle = false, sway = false, draggingId, onOrnamentPointerDown, className },
  ref,
) {
  const type = treeType(tree.kind);
  // Whole-pixel sizes/offsets: pixelated sprites at fractional coordinates drop or double rows (clipped edges).
  const stageW = Math.round(STAGE_W * scale);
  const stageH = Math.round(STAGE_H * scale);
  return (
    <div
      ref={ref}
      className={`tree-stage ${className ?? ''}`}
      style={{ width: stageW, height: stageH }}
    >
      <img className="pixel tree-img" src={type.src} alt={type.label} draggable={false} />
      {twinkle &&
        LIGHTS.map(([x, y], i) => (
          <span
            key={i}
            className="fairy-light"
            style={{
              left: `${x * 100}%`,
              top: `${y * 100}%`,
              background: LIGHT_COLORS[i % LIGHT_COLORS.length],
              animationDelay: `${(i * 0.37) % 2}s`,
              width: 5 * scale,
              height: 5 * scale,
            }}
          />
        ))}
      {tree.ornaments.map((o) => {
        const t = ornamentType(o.kind);
        if (!t) return null;
        const w = Math.round(t.width * scale);
        return (
          <img
            key={o.id}
            className={`pixel ornament ${onOrnamentPointerDown ? 'grab' : ''} ${
              sway && draggingId !== o.id ? 'sway' : ''
            }`}
            src={t.src}
            alt={t.label}
            draggable={false}
            style={{
              ...swayTiming(o.id),
              width: w,
              left: Math.round(o.x * stageW - w / 2),
              top: Math.round(o.y * stageH - w / 2),
              opacity: draggingId === o.id ? 0.25 : 1,
            }}
            onPointerDown={onOrnamentPointerDown ? (e) => onOrnamentPointerDown(o, e) : undefined}
          />
        );
      })}
    </div>
  );
});

export default TreeStage;
