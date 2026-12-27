"use client";

import * as m from "motion/react-m";
import { useRef, type ReactNode } from "react";

import { AddressSide, CallLink, STATUS } from "./address-side";
import { Flap, Pocket } from "./envelope";
import { Letter } from "./letter";
import { FOLDS } from "./pose";
import { useMail } from "./use-mail";
import { useSwipePlay } from "./use-swipe-play";

const sheet =
  "absolute inset-x-3 top-2 bottom-5 md:inset-x-[clamp(1.5rem,3vw,3.5rem)] md:top-5 md:bottom-[clamp(1.75rem,4svh,3rem)]";
/** On a tall screen the envelope stays landscape, as envelopes are. */
const mail = `${sheet} envelope-size`;

/**
 * The scene the site opens on. Scrolling handles one piece of mail: the
 * envelope turns over, its flap opens, the letter is drawn out folded, and
 * unfolds crease by crease until it fills the screen. Everything is a flat
 * sheet with its own transform, tied to scroll, so it runs backwards just as
 * well. use-mail.ts does the moving; this stacks the sheets, back to front.
 */
export function Hero({
  projectCount,
  enclosed,
}: {
  projectCount: number;
  /** Shown under the envelope on a tall screen, where there is room. */
  enclosed: ReactNode;
}) {
  const scene = useRef<HTMLElement>(null);
  const envelope = useRef<HTMLDivElement>(null);
  const letter = useRef<HTMLDivElement>(null);
  const move = useMail({ scene, envelope, letter });
  useSwipePlay(scene);

  return (
    // Reaches up behind the header, so the first pixel scrolled moves things.
    <section
      ref={scene}
      className="scene relative -mt-(--bar) h-[300svh] pt-(--bar) lg:h-[400svh]"
    >
      <div className="scene-stage sticky top-(--bar) h-[calc(100svh-var(--bar))] overflow-clip">
        {/* Inside of the envelope */}
        <m.div
          ref={envelope}
          style={move.back}
          className={`scene-back ${mail} envelope-paper envelope-inside ground-shadow rounded-lg`}
        />

        <m.div
          ref={letter}
          style={{
            ...move.letter,
            gridTemplateRows: FOLDS.map((part) => `${part}fr`).join(" "),
          }}
          // Lying open on a large screen it leaves a tenth of it free.
          className={`scene-letter ${sheet} z-10 grid lg:inset-x-[5%] lg:inset-y-[5%]`}
        >
          <m.div
            style={move.letterShadow}
            className="letter-shadow absolute inset-x-0 rounded-sm"
          />
          <Letter folds={move.folds} projectCount={projectCount} />
        </m.div>

        <m.div
          style={move.back}
          className={`scene-back ${mail} pointer-events-none z-20`}
        >
          <Pocket />
          <m.div
            style={{ opacity: move.backShade }}
            className="bg-ink absolute inset-0 rounded-lg"
          />
        </m.div>

        <m.div
          style={{ ...move.back, zIndex: move.flap.zIndex }}
          className={`scene-back ${mail} pointer-events-none`}
        >
          <Flap flap={move.flap} />
        </m.div>

        <m.div
          data-hero-card
          style={move.front}
          className={`scene-front ${mail} envelope-paper envelope-front text-paper tall:p-[4.5vw] z-40 flex flex-col justify-between rounded-lg p-5 md:p-[clamp(1.75rem,3vw,3.5rem)] [@media(max-height:30rem)]:p-4`}
        >
          <AddressSide />
          <m.div
            style={{ opacity: move.frontShade }}
            className="bg-ink pointer-events-none absolute inset-0 rounded-lg"
          />
        </m.div>

        {/* A landscape envelope leaves no room for these on a tall screen */}
        <m.div
          style={move.beside}
          className="scene-beside tall:flex absolute inset-x-6 hidden flex-col items-start"
        >
          <p className="scene-status mb-[clamp(1.25rem,3svh,2.5rem)] leading-snug font-medium text-balance">
            {STATUS}
          </p>
          <CallLink />
          {enclosed}
        </m.div>
      </div>
    </section>
  );
}
