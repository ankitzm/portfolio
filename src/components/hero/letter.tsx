import { useMotionValue, useTransform, type MotionValue } from "motion/react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";

/**
 * One part of the letter, hinged on the crease it shares with the middle.
 * `turn` is 0 lying open, 180 folded over the middle, blank side up.
 */
function Fold({
  turn,
  hinge,
  className = "",
  children,
}: {
  turn?: MotionValue<number>;
  hinge?: "top" | "bottom";
  className?: string;
  children: ReactNode;
}) {
  const flat = useMotionValue(0);
  const angle = turn ?? flat;
  const rotateX = useTransform(angle, (v) => (hinge === "bottom" ? -v : v));
  // Darkest edge-on to the light, and a touch grey on the blank side.
  const shade = useTransform(
    angle,
    (v) => 0.14 * Math.sin((v * Math.PI) / 180) + (v > 90 ? 0.035 : 0),
  );
  const face = `letter-paper absolute inset-0 backface-hidden ${className}`;
  const shadow = (
    <m.div
      style={{ opacity: shade }}
      className="letter-shade bg-ink pointer-events-none absolute inset-0"
    />
  );
  return (
    <m.div
      data-fold
      style={{
        rotateX,
        originY: hinge === "bottom" ? 1 : 0,
        transformPerspective: "150rem",
      }}
      // The top part is folded down last, so it lies over the bottom one.
      className={`letter-fold relative min-h-0 transform-3d ${hinge === "bottom" ? "z-10" : ""}`}
    >
      <div
        className={`${face} grid items-center px-6 md:px-[clamp(2rem,4.5vw,5rem)]`}
      >
        {children}
        {shadow}
      </div>
      {turn && <div className={`${face} fold-back rotate-x-180`}>{shadow}</div>}
    </m.div>
  );
}

/** The letter's three parts. The ends turn about their creases. */
export function Letter({
  folds,
  projectCount,
}: {
  folds: Record<"top" | "bottom", MotionValue<number>>;
  projectCount: number;
}) {
  return (
    <>
      <Fold
        turn={folds.top}
        hinge="bottom"
        className="letter-creased rounded-t-sm"
      >
        <p className="title tall:text-[11vw] text-[clamp(2rem,min(8vw,11svh),8rem)]">
          Hello, I&apos;m Ankit
        </p>
      </Fold>
      <Fold className="letter-creased">
        <p className="letter-text">
          For more than four years I&apos;ve been building web3 products, SDKs
          and interfaces people actually enjoy using. I write the code, and the
          docs that explain it.
        </p>
      </Fold>
      <Fold turn={folds.bottom} hinge="top" className="rounded-b-sm">
        <p className="letter-text">
          These days I work directly with clients, from first call to shipped
          product. I&apos;ve enclosed my four latest projects of {projectCount}.
          Keep the stamps.
        </p>
      </Fold>
    </>
  );
}
