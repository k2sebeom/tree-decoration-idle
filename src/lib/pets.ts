import catWalk from '../assets/pixel/cat/walk.png';
import catStretch from '../assets/pixel/cat/stretch.png';
import catGroom from '../assets/pixel/cat/groom.png';
import catSleep from '../assets/pixel/cat/sleep.png';
import dogWalk from '../assets/pixel/dog/walk.png';
import dogSit from '../assets/pixel/dog/wag.png';
import dogSniff from '../assets/pixel/dog/sniff.png';
import dogSleep from '../assets/pixel/dog/sleep.png';

export interface Clip {
  /** horizontal strip of square frames, drawn facing right (east) */
  src: string;
  /** frame indices into the strip; a non-looping clip holds its last frame */
  seq: number[];
  fps: number;
  loop: boolean;
  /** float a "z" while this clip plays */
  zzz?: boolean;
}

export interface PetDef {
  /** source frame size in px */
  frame: number;
  /** row of the paws inside a source frame */
  feetRow: number;
  /** must contain `walk` */
  clips: Record<string, Clip>;
  /** each entry is one activity: clips played in order; `secs` holds a looping clip for a random time */
  routine: { clip: string; secs?: [number, number] }[][];
  /** seconds before the first visit, and between visits */
  firstDelay: [number, number];
  gap: [number, number];
}

const range = (a: number, b: number) =>
  Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => (a < b ? a + i : a - i));

export const CAT: PetDef = {
  frame: 56,
  feetRow: 39,
  clips: {
    walk: { src: catWalk, seq: range(0, 5), fps: 8, loop: true },
    stretch: { src: catStretch, seq: [...range(0, 5), 5, 5, ...range(6, 8)], fps: 6, loop: false },
    groom: { src: catGroom, seq: range(0, 11), fps: 7, loop: true },
    lieDown: { src: catSleep, seq: range(0, 6), fps: 5, loop: false },
    sleep: { src: catSleep, seq: [...range(6, 8), 7], fps: 2, loop: true, zzz: true },
    getUp: { src: catSleep, seq: range(6, 0), fps: 6, loop: false },
  },
  routine: [
    [{ clip: 'lieDown' }, { clip: 'sleep', secs: [10, 22] }, { clip: 'getUp' }, { clip: 'stretch' }],
    [{ clip: 'stretch' }],
    [{ clip: 'groom', secs: [4, 7] }],
    [{ clip: 'groom', secs: [4, 7] }],
  ],
  firstDelay: [12, 25],
  gap: [60, 150],
};

export const DOG: PetDef = {
  frame: 56,
  feetRow: 40,
  clips: {
    walk: { src: dogWalk, seq: range(0, 5), fps: 9, loop: true },
    sitDown: { src: dogSit, seq: range(0, 6), fps: 6, loop: false },
    sit: { src: dogSit, seq: [...range(6, 8), 7], fps: 4, loop: true },
    standUp: { src: dogSit, seq: range(6, 0), fps: 7, loop: false },
    sniffDown: { src: dogSniff, seq: range(0, 4), fps: 6, loop: false },
    sniff: { src: dogSniff, seq: [...range(4, 6), 5], fps: 5, loop: true },
    sniffUp: { src: dogSniff, seq: range(4, 0), fps: 6, loop: false },
    lieDown: { src: dogSleep, seq: range(0, 4), fps: 5, loop: false },
    sleep: { src: dogSleep, seq: [...range(4, 8), ...range(7, 5)], fps: 2, loop: true, zzz: true },
    getUp: { src: dogSleep, seq: range(4, 0), fps: 6, loop: false },
  },
  routine: [
    [{ clip: 'lieDown' }, { clip: 'sleep', secs: [10, 22] }, { clip: 'getUp' }],
    [{ clip: 'sitDown' }, { clip: 'sit', secs: [4, 8] }, { clip: 'standUp' }],
    [{ clip: 'sitDown' }, { clip: 'sit', secs: [4, 8] }, { clip: 'standUp' }],
    [{ clip: 'sniffDown' }, { clip: 'sniff', secs: [3, 6] }, { clip: 'sniffUp' }],
  ],
  firstDelay: [40, 70],
  gap: [70, 160],
};
