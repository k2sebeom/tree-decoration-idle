import { useEffect, useMemo, useRef, useState } from 'react';
import DdayBadge from '../components/DdayBadge';
import Pet from '../components/Pet';
import Snow from '../components/Snow';
import TreeStage from '../components/TreeStage';
import { STAGE_H } from '../components/TreeStage';
import { backdropColor, CATEGORIES, ORNAMENTS, ornamentType, type Category } from '../lib/catalog';
import { CAT, DOG } from '../lib/pets';
import { DRAWER_H, TOP_H, TOP_W } from '../lib/layout';
import { playJingle } from '../lib/sound';
import { visibleHitAt } from '../lib/hitTest';
import { uid } from '../lib/store';
import type { PlacedOrnament, Settings, Tree } from '../lib/types';

interface Props {
  tree: Tree;
  settings: Settings;
  /** window is in edit size */
  editing: boolean;
  /** drawer is visually open (animates after `editing` flips) */
  open: boolean;
  isOnDesktop: boolean;
  onOpen: () => void;
  onClose: () => void;
  onShowOnDesktop: () => void;
  onChange: (ornaments: PlacedOrnament[]) => void;
  onOpenGallery: () => void;
  onOpenSettings: () => void;
}

interface Drag {
  kind: string;
  /** set when moving an ornament already on the tree */
  fromId: string | null;
  /** pointer position at drag start (later moves bypass React, see ghostRef) */
  x: number;
  y: number;
}

const HISTORY_LIMIT = 50;

/**
 * The tree widget and its edit drawer in one layout. The top part is pixel-identical
 * in both modes, so opening the drawer never moves the tree on screen.
 */
export default function Workspace(props: Props) {
  const { tree, settings, editing, open, isOnDesktop, onChange } = props;
  const s = settings.treeScale;

  const [hovered, setHovered] = useState(false);
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('전체');
  const [query, setQuery] = useState('');
  const [drag, setDrag] = useState<Drag | null>(null);
  const [overTrash, setOverTrash] = useState(false);
  const [history, setHistory] = useState<PlacedOrnament[][]>([]);
  const stageRef = useRef<HTMLDivElement>(null);
  const trashRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLImageElement>(null);

  // ---------- idle: click-through everywhere except visible parts of [data-hit] ----------

  useEffect(() => {
    if (editing) return;
    let over = false;
    const setOver = (hit: boolean) => {
      if (hit === over) return;
      over = hit;
      window.treeApi?.setHit(hit);
      setHovered(hit);
    };
    const onMove = (e: MouseEvent) => {
      // while a press is held (window drag), keep the window grabbable
      if (e.buttons & 1) return;
      setOver(visibleHitAt(e.clientX, e.clientY));
    };
    const onLeave = () => setOver(false);
    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      setHovered(false);
    };
  }, [editing]);

  // ---------- history ----------

  useEffect(() => setHistory([]), [tree.id]);

  const commit = (next: PlacedOrnament[]) => {
    setHistory((h) => [...h.slice(-HISTORY_LIMIT + 1), tree.ornaments]);
    onChange(next);
  };
  const undo = () => {
    const prev = history.at(-1);
    if (!prev) return;
    setHistory((h) => h.slice(0, -1));
    onChange(prev);
  };
  const clear = () => {
    if (tree.ornaments.length > 0 && window.confirm('트리의 장식을 모두 떼어낼까요?')) commit([]);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
      } else if (e.key === 'Escape') {
        props.onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // ---------- drag & drop ----------

  const inside = (el: HTMLElement | null, x: number, y: number) => {
    const r = el?.getBoundingClientRect();
    return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };

  useEffect(() => {
    if (!drag) return;
    // Move the ghost directly on the DOM: re-rendering the palette on every
    // pointermove made dragging sluggish.
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      const { clientX, clientY } = e;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const g = ghostRef.current;
        if (g) g.style.transform = `translate(${clientX - drag.x}px, ${clientY - drag.y}px)`;
        const over = inside(trashRef.current, clientX, clientY);
        setOverTrash((prev) => (prev === over ? prev : over));
      });
    };
    const onUp = (e: PointerEvent) => {
      const d = drag;
      setDrag(null);
      setOverTrash(false);
      if (inside(trashRef.current, e.clientX, e.clientY)) {
        if (d.fromId) {
          commit(tree.ornaments.filter((o) => o.id !== d.fromId));
          if (settings.sound) playJingle('remove');
        }
        return;
      }
      const r = stageRef.current?.getBoundingClientRect();
      if (!r || !inside(stageRef.current, e.clientX, e.clientY)) return;
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      if (d.fromId) commit(tree.ornaments.map((o) => (o.id === d.fromId ? { ...o, x, y } : o)));
      else commit([...tree.ornaments, { id: uid(), kind: d.kind, x, y }]);
      if (settings.sound) playJingle('place');
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp, { once: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [drag?.kind, drag?.fromId]); // re-bind only when a new drag starts

  const startDrag = (kind: string, fromId: string | null, e: React.PointerEvent) => {
    e.preventDefault();
    setDrag({ kind, fromId, x: e.clientX, y: e.clientY });
  };

  const visible = useMemo(() => {
    const q = query.trim();
    return ORNAMENTS.filter(
      (o) => (category === '전체' || o.category === (category as Category)) && (!q || o.label.includes(q)),
    );
  }, [category, query]);

  const ghost = drag && ornamentType(drag.kind);
  const ghostW = ghost ? ghost.width * s : 0;

  return (
    <div className={`ws ${open ? 'open' : ''}`}>
      <div
        className="top"
        style={{ width: TOP_W, height: TOP_H, ['--backdrop' as string]: backdropColor(tree.backdrop) }}
      >
        {settings.snow && <Snow density={36} />}

        {/* y of the pot base inside .top; the tree stays put at every scale */}
        {settings.cat && <Pet def={CAT} groundY={372} />}
        {settings.dog && <Pet def={DOG} groundY={372} />}

        <DdayBadge data-hit className="badge-drag" title="끌어서 옮기기"  />

        <div data-hit className="top-tree" title={editing ? undefined : '끌어서 옮기기 · 더블클릭으로 꾸미기'} style={{ marginTop: 6 + Math.round((1 - s) * STAGE_H) }} // smaller trees keep standing on the same spot
          onDoubleClick={editing ? undefined : props.onOpen}>
          <TreeStage
            ref={stageRef}
            tree={tree}
            scale={s}
            twinkle={settings.twinkle}
            sway={settings.sway}
            draggingId={drag?.fromId}
            onOrnamentPointerDown={open ? (o, e) => startDrag(o.kind, o.id, e) : undefined}
          />
        </div>

        <button data-hit className={`pill ${hovered && !editing ? 'show' : ''}`} onClick={props.onOpen}>
          꾸미기
        </button>

        {/* edit-only controls fade in over the same layout */}
        <div className="side left">
          <button className="tool-btn" onClick={undo} disabled={history.length === 0} title="되돌리기 (Ctrl+Z)">
            되돌리기
          </button>
          <button className="tool-btn" onClick={clear} disabled={tree.ornaments.length === 0}>
            비우기
          </button>
        </div>
        <div className="side right">
          <button className="tool-btn" onClick={props.onOpenGallery}>
            저장소
          </button>
          <button className="tool-btn" onClick={props.onOpenSettings}>
            설정
          </button>
        </div>
        <div ref={trashRef} className={`trash ${drag?.fromId ? 'show' : ''} ${overTrash ? 'over' : ''}`}>
          여기에 놓으면 삭제
        </div>
      </div>

      <section className="drawer" style={{ height: DRAWER_H }}>
        <div className="drawer-head">
          <div className="header-title">
            <b>{tree.name}</b>
            <span className="count">{tree.ornaments.length}</span>
          </div>
          <div className="drawer-actions">
            {!isOnDesktop && (
              <button className="chip on" onClick={props.onShowOnDesktop}>
                바탕화면에 표시
              </button>
            )}
            <button className="close-btn" onClick={props.onClose} title="접기 (Esc)">
              접기 ▾
            </button>
          </div>
        </div>
        <input className="search" placeholder="장식 검색…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="chips">
          {CATEGORIES.map((c) => (
            <button key={c} className={`chip ${c === category ? 'on' : ''}`} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>
        <div className="grid">
          {visible.map((o) => (
            <button key={o.kind} className="tile" title={o.label} onPointerDown={(e) => startDrag(o.kind, null, e)}>
              <img className="pixel" src={o.src} alt={o.label} draggable={false} />
            </button>
          ))}
          {visible.length === 0 && <p className="empty">찾는 장식이 없어요</p>}
        </div>
      </section>

      {drag && ghost && (
        <img
          ref={ghostRef}
          className="pixel ghost"
          src={ghost.src}
          alt=""
          style={{ width: ghostW, left: drag.x - ghostW / 2, top: drag.y - ghostW / 2 }}
        />
      )}
    </div>
  );
}
