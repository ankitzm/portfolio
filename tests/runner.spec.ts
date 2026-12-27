import { expect, test } from "@playwright/test";

import { newGame, press, step } from "../src/components/runner/game";

const run = (game: ReturnType<typeof newGame>, seconds: number, fps = 60) => {
  for (let i = 0; i < seconds * fps && game.mode !== "fallen"; i++)
    step(game, 1 / fps, 160);
  return game.mode;
};

test("postal run never trips by itself, at any frame rate", () => {
  for (const fps of [20, 30, 60, 120])
    expect(run(newGame(), 300, fps), `${fps} fps`).toBe("auto");
});

test("postal run can be played, lost and starts over", () => {
  const game = newGame();
  press(game);
  expect(game.mode).toBe("playing");
  expect(run(game, 10)).toBe("fallen");
  for (let i = 0; i < 60; i++) step(game, 1 / 60, 160);
  expect(game.mode).toBe("auto");
});

test("postal run stays winnable at top speed", () => {
  const game = newGame();
  press(game);
  for (let i = 0; i < 60 * 200; i++) {
    const next = game.obstacles.find((o) => o.x > 16);
    if (next && next.x - 16 < (95 + Math.min(45, game.score)) * 0.32)
      press(game);
    step(game, 1 / 60, 160);
    expect(game.mode, `at ${game.score}`).toBe("playing");
  }
  expect(game.score).toBeGreaterThan(100);
});
