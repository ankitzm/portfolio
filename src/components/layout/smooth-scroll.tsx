"use client";

import { useEffect } from "react";

/** Inertia scrolling on the window. Skipped under reduced motion. */
export function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lenis: { destroy: () => void } | undefined;
    let left = false;
    void import("lenis").then(({ default: Lenis }) => {
      if (!left) lenis = new Lenis({ autoRaf: true, anchors: true });
    });
    return () => {
      left = true;
      lenis?.destroy();
    };
  }, []);
  return null;
}
