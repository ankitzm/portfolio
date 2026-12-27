"use client";

import { useEffect } from "react";

/**
 * Inertia for mouse wheels. Touch screens have their own, and the library's
 * touch listeners would only hold swipes up. Skipped under reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (
      !matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)")
        .matches
    )
      return;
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
