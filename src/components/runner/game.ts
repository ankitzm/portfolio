/** The rules of the postal run. Lengths in units, 1/44 of the strip's height. */

export const HEIGHT = 44;
export const GROUND = 40;
/** Where the letter runs, by its middle, and how much of it can be hit. */
export const RUNNER = { x: 16, reach: 5.5 };

const GRAVITY = 380;
const JUMP = 123;
const TO_APEX = JUMP / GRAVITY;
const FALL_S = 0.8;

export type Obstacle = {
  x: number;
  kind: "mailbox" | "parcel";
  passed?: boolean;
};
export const SIZES = {
  mailbox: { width: 7, height: 11 },
  parcel: { width: 10, height: 8 },
};

export type Game = {
  mode: "auto" | "playing" | "fallen";
  /** Feet above the ground, and how fast they are rising. */
  y: number;
  rise: number;
  distance: number;
  score: number;
  /** Seconds since falling. */
  down: number;
  obstacles: Obstacle[];
};

export const newGame = (): Game => ({
  mode: "auto",
  y: 0,
  rise: 0,
  distance: 0,
  score: 0,
  down: 0,
  obstacles: [],
});

/** A press: takes over from the autopilot, and jumps. */
export function press(game: Game) {
  if (game.mode === "fallen") return;
  if (game.mode === "auto") {
    game.mode = "playing";
    game.score = 0;
  }
  if (!game.y) game.rise = JUMP;
}

/** Moves the game on by `dt` seconds, on a strip `width` long. */
export function step(
  game: Game,
  dt: number,
  width: number,
  random = Math.random,
) {
  if (game.mode === "fallen") {
    game.down += dt;
    if (game.down > FALL_S) {
      Object.assign(game, { mode: "auto", y: 0, rise: 0, obstacles: [] });
    }
    return;
  }

  // Faster the longer you last, up to a point.
  const speed = 95 + (game.mode === "playing" ? Math.min(45, game.score) : 0);
  game.distance += speed * dt;
  if (game.y || game.rise) {
    game.y = Math.max(0, game.y + game.rise * dt);
    game.rise = game.y ? game.rise - GRAVITY * dt : 0;
  }

  const { obstacles } = game;
  for (const o of obstacles) o.x -= speed * dt;
  if (obstacles[0]?.x < -20) obstacles.shift();
  const last = obstacles.at(-1);
  if (!last || last.x < width - 120 - 110 * random())
    obstacles.push({
      x: Math.max(width + 12, (last?.x ?? 0) + 120),
      kind: random() < 0.5 ? "mailbox" : "parcel",
    });

  for (const o of obstacles) {
    const size = SIZES[o.kind];
    const ahead = o.x - RUNNER.x;
    // On its own it jumps so as to be highest right over the obstacle.
    if (game.mode === "auto" && !game.y && ahead > 0)
      if (ahead <= speed * TO_APEX) game.rise = JUMP;
    if (
      Math.abs(ahead) < size.width / 2 + RUNNER.reach &&
      game.y < size.height - 1
    ) {
      game.mode = "fallen";
      game.down = 0;
      return;
    }
    if (!o.passed && ahead < -size.width) {
      o.passed = true;
      if (game.mode === "playing") game.score++;
    }
  }
}
