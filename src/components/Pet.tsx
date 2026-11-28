import { useEffect, useRef, useState } from 'react';
import { TOP_W } from '../lib/layout';
import type { PetDef } from '../lib/pets';

/** drawn at 2x to match the tree's pixel size */
const ZOOM = 2;
const WALK_SPEED = 26; // px/s
const MARGIN = 40;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((res, rej) => {
    const t = setTimeout(res, ms);
    signal.addEventListener('abort', () => (clearTimeout(t), rej(signal.reason)), { once: true });
  });

/**
 * A little animal that wanders in now and then, does one or two things from its
 * routine, then strolls off. Purely decorative: never takes pointer input.
 */
export default function Pet({ def, groundY }: { def: PetDef; groundY: number }) {
  const FRAME = def.frame * ZOOM;
  const elRef = useRef<HTMLDivElement>(null);
  const [anim, setAnim] = useState<string | null>(null);
  const [flip, setFlip] = useState(false);
  const [frame, setFrame] = useState(0);

  // Frame ticker for the current clip.
  useEffect(() => {
    if (!anim) return;
    const c = def.clips[anim];
    setFrame(c.seq[0]);
    let f = 0;
    const id = setInterval(() => {
      f = c.loop ? (f + 1) % c.seq.length : Math.min(f + 1, c.seq.length - 1);
      setFrame(c.seq[f]);
    }, 1000 / c.fps);
    return () => clearInterval(id);
  }, [anim, def]);

  // The wander script.
  useEffect(() => {
    const ac = new AbortController();
    const { signal } = ac;
    let x = 0;
    const place = () => {
      if (elRef.current) elRef.current.style.transform = `translateX(${Math.round(x)}px)`;
    };
    const walkTo = (target: number) =>
      new Promise<void>((res, rej) => {
        setFlip(target < x);
        setAnim('walk');
        let last = performance.now();
        let raf = 0;
        const step = (now: number) => {
          const d = Math.min(0.1, (now - last) / 1000) * WALK_SPEED;
          last = now;
          x = target > x ? Math.min(target, x + d) : Math.max(target, x - d);
          place();
          if (x === target) return res();
          raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
        signal.addEventListener('abort', () => (cancelAnimationFrame(raf), rej(signal.reason)), { once: true });
      });
    const spot = () => rand(MARGIN, TOP_W - MARGIN - FRAME);

    (async () => {
      await wait(rand(...def.firstDelay) * 1000, signal);
      for (;;) {
        x = Math.random() < 0.5 ? -FRAME : TOP_W; // enter from a random side
        place();
        await walkTo(spot());

        const acts = Math.random() < 0.4 ? 2 : 1;
        for (let i = 0; i < acts; i++) {
          for (const step of pick(def.routine)) {
            const c = def.clips[step.clip];
            setAnim(step.clip);
            const ms = step.secs ? rand(...step.secs) * 1000 : (c.seq.length / c.fps) * 1000 + 300;
            await wait(ms, signal);
          }
          if (i < acts - 1) await walkTo(spot());
        }

        await walkTo(x < TOP_W / 2 ? -FRAME : TOP_W);
        setAnim(null);
        await wait(rand(...def.gap) * 1000, signal);
      }
    })().catch(() => {});
    return () => ac.abort();
  }, [def, FRAME]);

  const c = anim ? def.clips[anim] : null;
  return (
    <div
      ref={elRef}
      className="pet"
      style={{ width: FRAME, height: FRAME, top: groundY - def.feetRow * ZOOM, visibility: c ? 'visible' : 'hidden' }}
      aria-hidden
    >
      {c && (
        <div
          className="pet-sprite"
          style={{
            backgroundImage: `url(${c.src})`,
            backgroundPosition: `${-frame * FRAME}px 0`,
            backgroundSize: `auto ${FRAME}px`,
            transform: flip ? 'scaleX(-1)' : undefined,
          }}
        />
      )}
      {c?.zzz && (
        <span className="pet-zzz" style={flip ? { left: 'auto', right: 82 } : undefined}>
          z
        </span>
      )}
    </div>
  );
}
