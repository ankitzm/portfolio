import {
  transform,
  useMotionValue,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, type RefObject } from "react";

import { CLEAR, DRAW, FOLDS, FULL, HALF, pose, type Layout } from "./pose";

/** Shown while `test` holds for the value. */
const useSeen = (value: MotionValue<number>, test: (v: number) => boolean) =>
  useTransform(value, (v) => (test(v) ? "visible" : "hidden"));

/** Where the envelope and letter lie, kept current as the window changes. */
function useLayout(
  envelope: RefObject<HTMLElement | null>,
  letter: RefObject<HTMLElement | null>,
) {
  const layout = useMotionValue<Layout>({
    stage: 800,
    envelope: { top: 20, width: 1300, height: 740 },
    letter: { top: 20, width: 1300, height: 740 },
    once: false,
  });
  useEffect(() => {
    const measure = () => {
      // Not laid out under reduced motion: there is no scene to place.
      if (!envelope.current?.offsetHeight) return;
      const [a, b] = [envelope.current, letter.current!].map((el) => ({
        top: el.offsetTop,
        width: el.offsetWidth,
        height: el.offsetHeight,
      }));
      layout.set({
        stage: envelope.current.parentElement!.offsetHeight,
        envelope: a,
        letter: b,
        once: matchMedia("(width >= 64rem)").matches,
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(envelope.current!);
    observer.observe(letter.current!);
    return () => observer.disconnect();
  }, [envelope, letter, layout]);
  return layout;
}

/** Every moving part of the opening scene, as a function of scroll. */
export function useMail({
  scene,
  envelope,
  letter,
}: Record<"scene" | "envelope" | "letter", RefObject<HTMLElement | null>>) {
  const { scrollYProgress } = useScroll({
    target: scene,
    offset: ["start start", "end end"],
  });
  // Read through a function, so nothing is handed to the browser's own scroll
  // timeline: that one counts from below the header, and would fade things
  // out ahead of the paper they belong to.
  const p = useTransform(() => scrollYProgress.get());
  const layout = useLayout(envelope, letter);
  const now = useTransform(() => pose(p.get(), layout.get()));

  // 1. turn over
  const scale = useTransform(() =>
    transform(p.get(), [0, 0.17], [1, now.get().scale]),
  );
  const envelopeY = useTransform(() =>
    p.get() < DRAW
      ? transform(p.get(), [0, 0.34], [0, now.get().y])
      : now.get().y,
  );
  const frontTurn = useTransform(p, [0, 0.18], [0, 90]);
  const frontSeen = useSeen(p, (v) => v < 0.18);
  const backTurn = useTransform(p, [0.18, 0.34], [-90, 0]);
  const backSeen = useSeen(p, (v) => v >= 0.18);
  const besideOpacity = useTransform(p, [0, 0.08], [1, 0]);
  const besideSeen = useSeen(p, (v) => v < 0.08);
  // 2. open: the tip swings toward you, then lies back behind the letter
  const flap = useTransform(p, [0.32, 0.49], [0, 180]);
  const flapZ = useTransform(flap, (v) => (v < 90 ? 30 : 1));
  const outside = useSeen(flap, (v) => v < 90);
  const inside = useSeen(flap, (v) => v >= 90);
  // The light stays put while the paper turns through it.
  const tilt = useTransform(p, [0, 0.1], [-1.1, 0]);
  const frontShade = useTransform(p, [0, 0.18], [0, 0.5]);
  const backShade = useTransform(p, [0.18, 0.34], [0.5, 0]);
  const flapShade = useTransform(
    p,
    [0.18, 0.31, 0.32, 0.41, 0.49],
    [0.5, 0, 0, 0.35, 0],
  );
  // 3. draw the letter out while the envelope drops away, then bring it close
  const letterY = useTransform(() => now.get().letterY);
  const letterScale = useTransform(() => now.get().letterScale);
  const letterSeen = useSeen(p, (v) => v >= 0.33);

  // 4. unfold it: the top part up, if it was folded, then the bottom down
  const topTurn = useTransform(() =>
    layout.get().once ? 0 : transform(p.get(), [CLEAR, HALF], [180, 0]),
  );
  const bottomTurn = useTransform(() =>
    transform(p.get(), [layout.get().once ? CLEAR : HALF, FULL], [180, 0]),
  );
  // Its shadow is only as long as the paper that is lying open.
  const folded = (part: number) => (v: number) =>
    `${100 * part * (1 - Math.max(0, Math.cos((v * Math.PI) / 180)))}%`;
  const shadowTop = useTransform(topTurn, folded(FOLDS[0]));
  const shadowBottom = useTransform(bottomTurn, folded(FOLDS[2]));

  return {
    beside: { opacity: besideOpacity, visibility: besideSeen },
    front: {
      y: envelopeY,
      scale,
      rotate: tilt,
      rotateY: frontTurn,
      transformPerspective: "187.5rem",
      visibility: frontSeen,
    },
    frontShade,
    back: {
      y: envelopeY,
      scale,
      rotateY: backTurn,
      transformPerspective: "187.5rem",
      visibility: backSeen,
    },
    backShade,
    flap: { turn: flap, zIndex: flapZ, shade: flapShade, outside, inside },
    letter: { y: letterY, scale: letterScale, visibility: letterSeen },
    folds: { top: topTurn, bottom: bottomTurn },
    letterShadow: { top: shadowTop, bottom: shadowBottom },
  };
}
