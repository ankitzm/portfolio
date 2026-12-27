"use client";

import { useAnimationFrame, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

import { draw, type Inks } from "./draw";
import { HEIGHT, newGame, press, step } from "./game";

const BEST = "postal-run-best";
/** How long the invitation to play, or your best, stays up. */
const HINT_S = 6;

const invite = () => ({
  text: matchMedia("(hover: hover)").matches ? "Click to play" : "Tap to play",
  left: HINT_S,
});

/**
 * An endless run along the header: a letter hops over mailboxes and parcels
 * by itself until pressed, then you do the jumping. Under reduced motion it
 * stands still until pressed.
 */
export function Runner() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const game = useRef(newGame());
  const view = useRef<{
    ctx: CanvasRenderingContext2D;
    width: number;
    inks: Inks;
  }>(undefined);
  const hint = useRef({ text: "", left: 0 });

  useEffect(() => {
    hint.current = invite();
    const el = canvas.current!;
    const measure = () => {
      const ctx = el.getContext("2d");
      if (!ctx || !el.offsetHeight) return;
      const unit = el.offsetHeight / HEIGHT;
      const density = Math.min(3, devicePixelRatio);
      el.width = el.offsetWidth * density;
      el.height = el.offsetHeight * density;
      ctx.scale(unit * density, unit * density);
      const style = getComputedStyle(el);
      ctx.font = `600 10px ${style.fontFamily}`;
      const ink = (name: string) => style.getPropertyValue(`--color-${name}`);
      view.current = {
        ctx,
        width: el.offsetWidth / unit,
        inks: {
          ink: ink("ink"),
          paper: ink("paper"),
          vermilion: ink("vermilion"),
          cobalt: ink("cobalt"),
          marigold: ink("marigold"),
        },
      };
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useAnimationFrame((_, delta) => {
    if (!view.current) return;
    const { ctx, width, inks } = view.current;
    const g = game.current;
    const dt = Math.min(delta / 1000, 0.05);
    const before = g.mode;
    if (!reduced || before !== "auto") step(g, dt, width);

    if (before === "playing" && g.mode === "fallen") {
      const best = Math.max(g.score, Number(localStorage.getItem(BEST)));
      localStorage.setItem(BEST, String(best));
      hint.current = { text: `${g.score}, best ${best}`, left: HINT_S };
    }
    if (!reduced) hint.current.left -= dt;
    const label =
      g.mode === "playing"
        ? String(g.score)
        : hint.current.left > 0
          ? hint.current.text
          : "";
    draw(ctx, g, width, inks, label);
  });

  return (
    <button
      type="button"
      aria-label="Postal run, a small game. Press to jump."
      // On the way down, so a jump doesn't wait for the finger to lift.
      onPointerDown={(e) => e.button === 0 && press(game.current)}
      onClick={(e) => e.detail === 0 && press(game.current)}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse" && game.current.mode === "auto")
          hint.current = invite();
      }}
      className="fade-in size-full cursor-pointer touch-manipulation select-none"
    >
      <canvas ref={canvas} className="runner-track size-full" />
    </button>
  );
}
