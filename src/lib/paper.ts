/** Clip-path shapes for folded and torn paper. Percent-based, so they scale. */

type Point = readonly [x: number, y: number];

const pct = (n: number) => `${+(n * 100).toFixed(2)}%`;

const polygon = (points: Point[]) =>
  `polygon(${points.map(([x, y]) => `${pct(x)} ${pct(y)}`).join(",")})`;

/** A triangle whose tip is softly rounded, as folded paper is. */
function fold(a: Point, tip: Point, b: Point, soft = 0.1) {
  const mix = (p: Point, q: Point, t: number): Point => [
    p[0] + (q[0] - p[0]) * t,
    p[1] + (q[1] - p[1]) * t,
  ];
  const from = mix(tip, a, soft);
  const to = mix(tip, b, soft);
  const curve = Array.from({ length: 13 }, (_, i) =>
    mix(mix(from, tip, i / 12), mix(tip, to, i / 12), i / 12),
  );
  return polygon([a, ...curve, b]);
}

export const flapShape = fold([0, 0], [0.5, 1], [1, 0]);
export const bottomShape = fold([0, 1], [0.5, 0.42], [1, 1]);
export const leftShape = fold([0, 0], [0.54, 0.54], [0, 1]);
export const rightShape = fold([1, 0], [0.46, 0.54], [1, 1]);

/** Repeatable noise: server, client and both sides of a tear must agree. */
const noise = (i: number) => {
  const n = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return n - Math.floor(n);
};

const rem = (px: number) => `${+(px / 16).toFixed(3)}rem`;

/** How far the torn edge strays, in px on a laptop, at a share `u` of its length. */
const stray = (u: number) => {
  const at = u * 150;
  const i = Math.floor(at);
  const fine = noise(i) + (noise(i + 1) - noise(i)) * (at - i);
  const broad = Math.sin(u * 19) + Math.sin(u * 43 + 2);
  return 3.5 + broad * 1.1 + fine * 3.2;
};

const seam = Array.from({ length: 151 }, (_, i) => {
  const u = i / 150;
  return [`calc(100% - ${rem(stray(u))})`, u] as const;
});

/** The sheet's edge once its stub has been ripped off: its right side... */
export const tornRight = `polygon(0 0,${seam.map(([edge, u]) => `${edge} ${pct(u)}`).join(",")},0 100%)`;
/** ...or its bottom, the same tear turned a quarter clockwise. */
export const tornBottom = `polygon(100% 0,${seam.map(([edge, u]) => `${pct(1 - u)} ${edge}`).join(",")},0 0)`;

/**
 * One slice of the stub's left edge, from `top` to `bottom` as shares of the
 * whole. `inset` pushes it in: the printed face sits further in than the bare
 * fibres it was ripped from.
 */
export function tornLeft(top: number, bottom: number, inset: number) {
  const steps = 10;
  const edge = Array.from({ length: steps + 1 }, (_, i) => {
    const t = 1 - i / steps;
    const u = top + (bottom - top) * t;
    const ragged = inset
      ? inset * (0.35 + noise(Math.floor(u * 170) + 900))
      : 0;
    return `${rem(7 - stray(u) + ragged)} ${pct(t)}`;
  });
  return `polygon(100% 0,100% 100%,${edge.join(",")})`;
}
