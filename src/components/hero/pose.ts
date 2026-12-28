import { transform } from "motion/react";

/** Where things lie before any transform, in px within the stage. */
export type Layout = {
  stage: number;
  envelope: { top: number; width: number; height: number };
  letter: { top: number; width: number; height: number };
  /** Folded once, so the greeting always shows. Otherwise folded twice. */
  once: boolean;
};

/** The flap's length, as a share of the envelope's height. */
export const FLAP = 0.6;

/** The letter's parts, as shares of its length. */
export const FOLDS = [0.24, 0.38, 0.38];

/**
 * Scroll at which the letter starts out, is clear of the envelope, has its
 * top part up if that was folded, and lies open. Each step begins as the one
 * before it ends: a stretch of scroll that moves nothing feels stuck.
 */
export const DRAW = 0.47;
export const CLEAR = 0.68;
export const HALF = 0.82;
export const FULL = 0.97;

/**
 * Where the open envelope and its letter are at scroll `p`. Folded, the
 * letter is one or two parts long and fits inside the envelope. It grows, as it
 * unfolds, only once the envelope has left the screen: paper is never wider
 * than what it came out of.
 */
export function pose(p: number, { stage, envelope, letter, once }: Layout) {
  const scale = Math.min(0.9, (0.66 * stage) / envelope.height);
  const width = envelope.width * scale;
  const height = envelope.height * scale;
  // Flap and pocket centred together, or from the top if they don't fit.
  const spare = stage - height * (1 + FLAP);
  const open = height * FLAP + Math.max(stage * 0.02, spare / 2);
  // Down off the screen, with the flap trailing above it.
  const top = transform(p, [DRAW, CLEAR], [open, stage * 1.06 + height * FLAP]);

  // What shows of the letter while folded, as shares of its length.
  const from = once ? 0 : FOLDS[0];
  const to = FOLDS[0] + FOLDS[1];
  const small = Math.min(
    (0.93 * width) / letter.width,
    (0.9 * height) / ((to - from) * letter.height),
  );
  const size = transform(p, [CLEAR, FULL], [small, 1]);
  const middle = letter.top + letter.height / 2;
  // Folded, that is what gets centred, not the letter as a whole.
  const lift = (0.5 - (from + to) / 2) * letter.height * small;
  const tucked =
    open + height * 0.05 + ((to - from) * letter.height * small) / 2;
  const centre = transform(
    p,
    [DRAW, CLEAR, FULL],
    [tucked + lift, middle + lift, middle],
  );
  return {
    scale,
    y: top + height / 2 - (envelope.top + envelope.height / 2),
    letterY: centre - middle,
    letterScale: size,
  };
}
