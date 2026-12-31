// Frame-driven choreography for "WE YEARN" bunting greeting.
// Core wordplay: the seven pennants of NEW YEAR are an exact anagram of WE YEARN,
// so the same blue flags detach and rearrange. HAPPY folds away at the turn,
// then returns quietly as the "HAPPY 2027" sign-off.

export const FPS = 30;
export const FRAMES = 270; // 9.0 s, no audio

export const FLAG = {
  smallW: 76, smallH: 96,
  gatherW: 92, gatherH: 116,
  heroW: 116, heroH: 150,
  gap: 8, heroGap: 10, wordGap: 52,
};
export const OPEN_LETTERS = 'HAPPYNEWYEAR'.split('');
export const BLUE_START = 5;
export const BLUE_COUNT = 7;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (v: number) => {
  const k = clamp01(v);
  return k * k * (3 - 2 * k);
};
export const easeOut = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);
export const easeInOutCubic = (v: number) => {
  const k = clamp01(v);
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
};
export const easeOutBack = (v: number) => {
  const k = clamp01(v);
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
};

export const spanY = (x: number, centerY: number, halfSpan: number, sag: number) =>
  centerY - sag * Math.pow((x - 540) / halfSpan, 2);

type Slot = {x: number; y: number};

export const laidOut = (width: number, gap: number, count: number, wordGap = 0, wordBreakAfter = -1): Slot[] => {
  const widths: number[] = [];
  for (let i = 0; i < count; i++) {
    if (i > 0) widths.push(gap + (i === wordBreakAfter ? wordGap : 0));
    widths.push(width);
  }
  const total = widths.reduce((a, b) => a + b, 0);
  let cursor = 540 - total / 2 + width / 2;
  return widths.filter((_, i) => i % 2 === 0).map((w, i) => {
    const x = cursor;
    cursor += w + (i < count - 1 ? gap + (i === wordBreakAfter ? wordGap : 0) : 0);
    return {x, y: 0};
  });
};

export const initialFlags = laidOut(FLAG.smallW, FLAG.gap, 12);
// After HAPPY departs, the seven blue pennants gather and center on a shallower strand.
export const gatheredFlags = laidOut(FLAG.gatherW, FLAG.heroGap, 7).slice(0, 7);

// Final seven pennants: W E   Y E A R N (word gap after index 1).
export const finalFlags = laidOut(FLAG.heroW, FLAG.heroGap, 7, FLAG.wordGap, 1);

// Source blue pennant (NEW YEAR) -> destination slot in WE YEARN.
// Letter stays on its flag throughout; only the order changes.
export const blueRouting: {letter: string; from: number; to: number; arc: number; tilt: number; delay: number}[] = [
  {letter: 'N', from: 0, to: 6, arc: -240, tilt: -14, delay: 5},
  {letter: 'E', from: 1, to: 1, arc: -70, tilt: 6, delay: 2},
  {letter: 'W', from: 2, to: 0, arc: 132, tilt: -9, delay: 0},
  {letter: 'Y', from: 3, to: 2, arc: -96, tilt: 7, delay: 4},
  {letter: 'E', from: 4, to: 3, arc: 106, tilt: -7, delay: 6},
  {letter: 'A', from: 5, to: 4, arc: -74, tilt: 5, delay: 3},
  {letter: 'R', from: 6, to: 5, arc: 84, tilt: -5, delay: 1},
];

export const BEATS = {
  stringDraw: [0, 24],
  unfoldStart: 8,
  unfoldStep: 2.6,
  happyExit: [54, 78],
  gather: [58, 88],
  rearrange: [92, 146],
  settle: [146, 174],
  signoff: [158, 196],
};

