/** Spider silk on a canvas: a cord shot at something, and the splat it makes. */

export type Point = { x: number; y: number };

/** Where a spot on the paper, in its own px, is on the canvas right now. */
type Place = (x: number, y: number) => Point;

const TAU = Math.PI * 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const between = (a: Point, b: Point, t: number): Point => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
});

/** Uneven, but the same every frame. */
const SPOKES = [0.92, 0.66, 1.08, 0.74, 0.98, 0.6, 1.12, 0.8, 0.7, 1.02, 0.78];
const RINGS = [0.24, 0.46, 0.7, 0.9];

const spoke = (i: number, radius: number) => {
  const n = i % SPOKES.length;
  const angle = ((n + 0.3 * Math.sin(n * 7.3)) / SPOKES.length) * TAU;
  const reach = SPOKES[n] * radius;
  return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach };
};

/** White silk, over the shadow that lets it read on white paper too. */
function silk(
  ctx: CanvasRenderingContext2D,
  path: Path2D,
  width: number,
  ink: string,
  white: string,
) {
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = width + 1;
  ctx.translate(0.8, 1.8);
  ctx.stroke(path);
  ctx.restore();
  ctx.strokeStyle = white;
  ctx.lineWidth = width;
  ctx.stroke(path);
}

export type Shot = {
  /** Where it is fired from, on the canvas. */
  from: Point;
  /** What it sticks to: a spot on the paper, and how to find it. */
  hit: Point;
  place: Place;
  radius: number;
  /** 0 fired, 1 landed. */
  reach: number;
  /** 0 just landed, 1 fully splattered. */
  splat: number;
  /** 1 loose and coiling, 0 pulled tight. */
  slack: number;
  /** Seconds, for the shimmer in the line. */
  time: number;
};

export function drawShot(
  ctx: CanvasRenderingContext2D,
  shot: Shot,
  ink: string,
  white: string,
) {
  const { from, hit, place, radius, reach, splat, slack, time } = shot;
  if (reach <= 0) return;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const centre = place(hit.x, hit.y);
  const length = Math.hypot(centre.x - from.x, centre.y - from.y) || 1;
  const normal = {
    x: -(centre.y - from.y) / length,
    y: (centre.x - from.x) / length,
  };

  // The cord: three filaments wound round each other, flung in a loose coil.
  for (let f = 0; f < 3; f++) {
    const cord = new Path2D();
    for (let i = 0; i <= 60; i++) {
      const t = (i / 60) * reach;
      const at = between(from, centre, t);
      const pinned = Math.sin(Math.PI * Math.min(1, t / reach)) ** 0.7;
      const coil =
        Math.sin(t * 24 + f * 2.1 - time * 34) * (1.8 + 20 * slack) * pinned;
      const sag = 42 * slack * Math.sin(Math.PI * t);
      cord.lineTo(at.x + normal.x * coil, at.y + normal.y * coil + sag);
    }
    silk(ctx, cord, f ? 1.3 : 2.6, ink, white);
  }
  if (splat <= 0) return;

  const on = (p: Point, k: number) => place(hit.x + p.x * k, hit.y + p.y * k);
  const web = new Path2D();
  const threads = new Path2D();
  SPOKES.forEach((_, i) => {
    const a = spoke(i, radius);
    const b = spoke(i + 1, radius);
    const tip = on(a, splat);
    web.moveTo(centre.x, centre.y);
    web.lineTo(tip.x, tip.y);
    // Each ring sags toward the middle between two spokes.
    for (const ring of RINGS) {
      const p = on(a, ring * splat);
      const q = on(b, ring * splat);
      const dip = between(between(p, q, 0.5), centre, 0.26);
      threads.moveTo(p.x, p.y);
      threads.quadraticCurveTo(dip.x, dip.y, q.x, q.y);
    }
  });

  // Stays: from the cord out to the splat's rim, so the pull is spread.
  const root = between(centre, from, Math.min(0.5, (radius * 2.3) / length));
  const facing = SPOKES.map((_, i) => on(spoke(i, radius), splat * 0.92))
    .sort(
      (a, b) =>
        Math.hypot(a.x - from.x, a.y - from.y) -
        Math.hypot(b.x - from.x, b.y - from.y),
    )
    .slice(0, 5)
    .sort((a, b) => a.y - b.y);
  facing.forEach((rim, i) => {
    web.moveTo(root.x, root.y);
    web.lineTo(rim.x, rim.y);
    const next = facing[i + 1];
    if (!next) return;
    for (const t of [0.35, 0.6, 0.82]) {
      const p = between(root, rim, t);
      const q = between(root, next, t);
      const dip = between(between(p, q, 0.5), root, 0.14);
      threads.moveTo(p.x, p.y);
      threads.quadraticCurveTo(dip.x, dip.y, q.x, q.y);
    }
  });
  silk(ctx, threads, 1.1, ink, white);
  silk(ctx, web, 1.7, ink, white);

  // Where it hit, a knot.
  ctx.fillStyle = white;
  ctx.beginPath();
  ctx.arc(centre.x, centre.y, 4.5 * splat, 0, TAU);
  ctx.fill();
}
