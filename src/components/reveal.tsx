"use client";

import { MotionConfig, motion } from "motion/react";
import type { ReactNode } from "react";

/** Honours prefers-reduced-motion for every motion component below it. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

const ease = [0.2, 0.7, 0.2, 1] as const;

/** Slides up into place once, when it scrolls in. */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.8, ease, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Pressed onto the page: a cancellation landing. */
export function Press({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.35, rotate: 8 }}
      whileInView={{ opacity: 1, scale: 1, rotate: -9 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ type: "spring", stiffness: 260, damping: 24, delay: 0.15 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
