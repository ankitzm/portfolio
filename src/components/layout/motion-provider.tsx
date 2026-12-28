"use client";

import { LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";

const features = () =>
  import("./motion-features").then((module) => module.default);

/**
 * Pages use `m` components, which come without the animation engine; it
 * arrives after the first paint. `strict` keeps the full `motion` ones out.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={features} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
