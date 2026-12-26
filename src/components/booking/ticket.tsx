"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef, type CSSProperties } from "react";

import { LEFT, rip, TEAR_S, TOTAL_S } from "./flight";
import { Sheet } from "./sheet";
import { BANDS, Stub } from "./stub";
import { createTear, PERSPECTIVE } from "./tear";

/**
 * A call as a paper ticket, its stub on the right, or along the bottom where
 * there is no room beside. Pressing it rips the stub off, end to end,
 * the freed part curling toward you while the rest still holds. Then a web
 * shoots in from each edge of the screen, sticks, tightens, and yanks its
 * half away. One clock drives it all; tear.ts draws each frame.
 */
export function Ticket({
  onTorn,
  onGone,
}: {
  /** The first half is on its way: what's under the ticket may show. */
  onTorn: () => void;
  /** Both halves have left. */
  onGone: () => void;
}) {
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const paper = useRef<ReturnType<typeof createTear>>(undefined);
  const clock = useRef<{ stop: () => void }>(undefined);
  const torn = useRef(false);
  /** How much of the seam is open, 0 to 1. */
  const ripped = useRef(0);

  useEffect(() => {
    paper.current = createTear(root.current!, canvas.current!);
    return () => clock.current?.stop();
  }, []);

  // A mouse over the ticket lifts the corner; leaving lets it fall back.
  const peek = (to: number) => {
    if (torn.current || reduced) return;
    clock.current?.stop();
    paper.current?.scale();
    clock.current = animate(ripped.current, to, {
      duration: 0.45,
      ease: "easeOut",
      onUpdate: (s) => {
        ripped.current = s;
        paper.current?.draw(s, 0);
      },
    });
  };

  const tear = () => {
    if (torn.current) return;
    torn.current = true;
    clock.current?.stop();
    if (reduced) {
      onTorn();
      onGone();
      return;
    }
    paper.current?.measure();
    let shown = false;
    clock.current = animate(0, TOTAL_S, {
      duration: TOTAL_S,
      ease: "linear",
      onUpdate: (now) => {
        const t = Math.max(0, now - TEAR_S);
        if (t > LEFT.yanked && !shown) {
          shown = true;
          onTorn();
        }
        paper.current?.draw(Math.max(ripped.current, rip(now / TEAR_S)), t);
      },
      onComplete: onGone,
    });
  };

  return (
    <div
      ref={root}
      onClick={tear}
      onPointerEnter={(e) => e.pointerType === "mouse" && peek(0.16)}
      onPointerLeave={() => peek(0)}
      style={{ "--bands": BANDS } as CSSProperties}
      className="ticket-seam absolute inset-0 z-10 flex cursor-pointer flex-col lg:flex-row"
    >
      <div data-sheet className="stamp-shadow min-h-0 min-w-0 flex-1">
        <Sheet />
      </div>
      <div
        style={{ perspective: `${PERSPECTIVE / 16}rem` }}
        className="relative h-(--stub) shrink-0 lg:h-auto lg:w-(--stub)"
      >
        <div
          data-shadow
          className="bg-ink/35 absolute inset-1 opacity-25 blur-xl"
        />
        <div
          aria-hidden="true"
          data-stub
          className="absolute inset-0 transform-3d"
        >
          <Stub />
        </div>
        {/* No onClick: clicks and Enter bubble to the ticket's handler. */}
        <button
          type="button"
          className="absolute inset-0 cursor-pointer rounded-b-lg lg:rounded-l-none lg:rounded-r-lg"
        >
          <span className="sr-only">Tear here to book</span>
        </button>
      </div>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute z-10 max-w-none"
      />
    </div>
  );
}
