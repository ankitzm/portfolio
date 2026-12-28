"use client";

import * as m from "motion/react-m";
import type { ReactNode } from "react";

const ease = [0.2, 0.7, 0.2, 1] as const;

/**
 * Slides up into place once, when it scrolls in. `above` is for what is on
 * screen from the start: CSS moves that, so it shows before scripts load.
 */
export function Reveal({
  children,
  delay = 0,
  above = false,
}: {
  children: ReactNode;
  delay?: number;
  above?: boolean;
}) {
  if (above) return <div className="rise">{children}</div>;
  return (
    <m.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.8, ease, delay }}
    >
      {children}
    </m.div>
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
    <m.div
      initial={{ opacity: 0, scale: 1.35, rotate: 8 }}
      whileInView={{ opacity: 1, scale: 1, rotate: -9 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ type: "spring", stiffness: 260, damping: 24, delay: 0.15 }}
      className={className}
    >
      {children}
    </m.div>
  );
}
