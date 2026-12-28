import { GROUND, HEIGHT, RUNNER, SIZES, type Game } from "./game";

export type Inks = Record<
  "ink" | "paper" | "vermilion" | "cobalt" | "marigold",
  string
>;

type Ctx = CanvasRenderingContext2D;

function box(
  ctx: Ctx,
  fill: string,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | number[] = 1,
) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function line(ctx: Ctx, ink: string, width: number, points: number[][]) {
  ctx.strokeStyle = ink;
  ctx.lineWidth = width;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.stroke();
}

/** A letter on legs, its feet at the origin. */
function letter(ctx: Ctx, inks: Inks, stride: number, airborne: boolean) {
  for (const side of [0, Math.PI]) {
    const swing = airborne ? (side ? -3.5 : 3.5) : Math.sin(stride + side) * 4;
    const lift = airborne ? 1 : Math.max(0, Math.cos(stride + side)) * 2;
    const hip = side ? -2.5 : 2.5;
    line(ctx, inks.ink, 1.5, [
      [hip, -5],
      [hip + swing, -0.8 - lift],
      [hip + swing + 1.8, -0.8 - lift],
    ]);
  }
  const bob = airborne ? 0 : Math.abs(Math.sin(stride)) * 0.9;
  ctx.translate(0, -bob);
  box(ctx, inks.vermilion, -8.5, -16, 17, 11.5, 1.2);
  line(ctx, inks.paper, 1.1, [
    [-7, -14.6],
    [0, -9.6],
    [7, -14.6],
  ]);
}

function mailbox(ctx: Ctx, inks: Inks) {
  box(ctx, inks.cobalt, -3.5, -11, 7, 11, [3.5, 3.5, 0.5, 0.5]);
  box(ctx, inks.paper, -2, -7.8, 4, 1.2, 0.4);
}

function parcel(ctx: Ctx, inks: Inks) {
  box(ctx, inks.marigold, -5, -8, 10, 8, 0.8);
  line(ctx, inks.ink, 0.9, [
    [0, -8],
    [0, 0],
  ]);
}

/** One frame, on a context already scaled to units. */
export function draw(
  ctx: Ctx,
  game: Game,
  width: number,
  inks: Inks,
  label: string,
) {
  ctx.clearRect(0, 0, width, HEIGHT);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // The road: a dashed rule that slides by.
  ctx.save();
  ctx.setLineDash([9, 5]);
  ctx.lineDashOffset = game.distance % 14;
  line(ctx, inks.ink, 1, [
    [0, GROUND + 1],
    [width, GROUND + 1],
  ]);
  ctx.restore();

  for (const { x, kind } of game.obstacles) {
    if (x > width + SIZES[kind].width) continue;
    ctx.save();
    ctx.translate(x, GROUND);
    (kind === "mailbox" ? mailbox : parcel)(ctx, inks);
    ctx.restore();
  }

  ctx.save();
  const fallen = game.mode === "fallen";
  // Knocked over, it hops up and lands on its back.
  const hop = fallen ? Math.max(0, 40 * game.down - 80 * game.down ** 2) : 0;
  ctx.translate(RUNNER.x, GROUND - game.y - hop);
  if (fallen) {
    ctx.translate(0, -8);
    ctx.rotate(-Math.min(1, game.down / 0.4) * Math.PI);
    ctx.translate(0, 8);
  } else ctx.rotate((-game.rise / 123) * 0.16);
  letter(ctx, inks, game.distance / 6.5, game.y > 0 || fallen);
  ctx.restore();

  if (!label) return;
  ctx.fillStyle = inks.ink;
  ctx.textAlign = "right";
  ctx.fillText(label, width - 10, 12);
}
