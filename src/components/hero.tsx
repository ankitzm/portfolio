"use client";

import {
  motion,
  transform,
  useMotionValue,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";

import { FlapInside, FlapOutside, Pocket } from "@/components/envelope";
import { Postmark } from "@/components/postmark";
import { flapShape } from "@/lib/paper";
import portrait from "../../public/portrait.jpeg";

/** Where things lie before any transform, in px within the stage. */
type Layout = {
  stage: number;
  envelope: { top: number; width: number; height: number };
  letter: { top: number; width: number; height: number };
  /** Folded once, so the greeting always shows. Otherwise folded twice. */
  once: boolean;
};

/** The flap's length, as a share of the envelope's height. */
const FLAP = 0.6;

/** The letter's parts, as shares of its length. */
const FOLDS = [0.24, 0.38, 0.38];

/**
 * Scroll at which the letter starts out, is clear of the envelope, has its
 * top part up if that was folded, and lies open.
 */
const DRAW = 0.54;
const CLEAR = 0.72;
const HALF = 0.82;
const FULL = 0.94;

/**
 * Where the open envelope and its letter are at scroll `p`. Folded, the
 * letter is one or two parts long and fits inside the envelope. It grows, as it
 * unfolds, only once the envelope has left the screen: paper is never wider
 * than what it came out of.
 */
function pose(p: number, { stage, envelope, letter, once }: Layout) {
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
    <motion.div
      style={{ opacity: shade }}
      className="letter-shade bg-ink pointer-events-none absolute inset-0"
    />
  );
  return (
    <motion.div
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
    </motion.div>
  );
}

/** Machine cancellation: a postmark on the stamp's edge, trailing waves. */
function Cancellation() {
  return (
    <div className="ink-stamp text-ink absolute right-[68%] bottom-[-9%] flex w-[56%] -rotate-6 items-center md:right-[70%] md:bottom-[12%] md:w-[128%]">
      <svg
        viewBox="0 0 200 110"
        className="hidden w-[60%] md:block"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        aria-hidden="true"
      >
        {[12, 34, 56, 78, 100].map((y) => (
          <path
            key={y}
            d={`M2 ${y}c16-13 33-13 49 0s33 13 49 0 33-13 49 0 33 13 49 0`}
          />
        ))}
      </svg>
      <Postmark
        place="Ankit Singh"
        date={["India", "2021"]}
        className="w-full shrink-0 md:w-[44%]"
      />
    </div>
  );
}

/**
 * The scene the site opens on. Scrolling handles one piece of mail: the
 * envelope turns over, its flap opens, the letter is drawn out folded, and
 * unfolds crease by crease until it fills the screen. Everything is a flat sheet with its own transform, tied
 * to scroll, so it runs backwards just as well.
 */
export function Hero({ projectCount }: { projectCount: number }) {
  const scene = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({
    target: scene,
    offset: ["start start", "end end"],
  });

  const envelope = useRef<HTMLDivElement>(null);
  const letter = useRef<HTMLDivElement>(null);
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
      const [a, b] = [envelope.current!, letter.current!].map((el) => ({
        top: el.offsetTop,
        width: el.offsetWidth,
        height: el.offsetHeight,
      }));
      layout.set({
        stage: envelope.current!.parentElement!.offsetHeight,
        envelope: a,
        letter: b,
        once: matchMedia("(width >= 64rem)").matches,
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(envelope.current!);
    observer.observe(letter.current!);
    return () => observer.disconnect();
  }, [layout]);
  const now = useTransform(() => pose(p.get(), layout.get()));

  // 1. turn over
  const scale = useTransform(() =>
    transform(p.get(), [0.03, 0.17], [1, now.get().scale]),
  );
  const envelopeY = useTransform(() =>
    p.get() < DRAW
      ? transform(p.get(), [0.18, 0.34], [0, now.get().y])
      : now.get().y,
  );
  const frontTurn = useTransform(p, [0.03, 0.18], [0, 90]);
  const frontSeen = useTransform(p, (v) => (v < 0.18 ? "visible" : "hidden"));
  const backTurn = useTransform(p, [0.18, 0.34], [-90, 0]);
  const backSeen = useTransform(p, (v) => (v < 0.18 ? "hidden" : "visible"));
  const besideOpacity = useTransform(p, [0.02, 0.09], [1, 0]);
  const besideSeen = useTransform(p, (v) => (v < 0.09 ? "visible" : "hidden"));
  // 2. open: the tip swings toward you, then lies back behind the letter
  const flap = useTransform(p, [0.36, 0.52], [0, 180]);
  const flapZ = useTransform(flap, (v) => (v < 90 ? 30 : 1));
  const outside = useTransform(flap, (v) => (v < 90 ? "visible" : "hidden"));
  const inside = useTransform(flap, (v) => (v < 90 ? "hidden" : "visible"));
  // The light stays put while the paper turns through it.
  const tilt = useTransform(p, [0, 0.1], [-1.1, 0]);
  const frontShade = useTransform(p, [0.03, 0.18], [0, 0.5]);
  const backShade = useTransform(p, [0.18, 0.34], [0.5, 0]);
  const flapShade = useTransform(
    p,
    [0.18, 0.34, 0.36, 0.44, 0.52],
    [0.5, 0, 0, 0.35, 0],
  );
  // 3. draw the letter out while the envelope drops away, then bring it close
  const letterY = useTransform(() => now.get().letterY);
  const letterScale = useTransform(() => now.get().letterScale);
  const letterSeen = useTransform(p, (v) => (v < 0.35 ? "hidden" : "visible"));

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

  const back = {
    y: envelopeY,
    scale,
    rotateY: backTurn,
    transformPerspective: "187.5rem",
    visibility: backSeen,
  };
  const sheet =
    "absolute inset-x-3 top-2 bottom-5 md:inset-x-[clamp(1.5rem,3vw,3.5rem)] md:top-5 md:bottom-[clamp(1.75rem,4svh,3rem)]";
  // On a tall screen the envelope stays landscape, as envelopes are.
  const mail = `${sheet} envelope-size`;
  const status =
    "Open to freelance and full-time work. Scroll to open the letter.";
  const call = (
    <Link
      href="/#booking"
      className="bg-paper text-ink hover:bg-ink hover:text-paper tall:bg-ink tall:text-paper tall:hover:bg-vermilion shrink-0 rounded-full px-7 py-4 font-semibold transition-colors md:text-lg [@media(max-height:30rem)]:py-3"
    >
      Book a call
    </Link>
  );

  return (
    <section ref={scene} className="scene relative h-[400svh]">
      <div className="scene-stage sticky top-(--bar) h-[calc(100svh-var(--bar))] overflow-clip">
        {/* Inside of the envelope */}
        <motion.div
          ref={envelope}
          style={back}
          className={`scene-back ${mail} envelope-paper envelope-inside ground-shadow rounded-lg`}
        />

        {/* The letter */}
        <motion.div
          ref={letter}
          style={{
            y: letterY,
            scale: letterScale,
            visibility: letterSeen,
            gridTemplateRows: FOLDS.map((part) => `${part}fr`).join(" "),
          }}
          // Lying open on a large screen it leaves a tenth of it free.
          className={`scene-letter ${sheet} z-10 grid lg:inset-x-[5%] lg:inset-y-[5%]`}
        >
          <motion.div
            style={{ top: shadowTop, bottom: shadowBottom }}
            className="letter-shadow absolute inset-x-0 rounded-sm"
          />
          <Fold
            turn={topTurn}
            hinge="bottom"
            className="letter-creased rounded-t-sm"
          >
            <p className="title tall:text-[11vw] text-[clamp(2rem,min(8vw,11svh),8rem)]">
              Hello, I&apos;m Ankit
            </p>
          </Fold>
          <Fold className="letter-creased">
            <p className="letter-text">
              For more than four years I&apos;ve been building web3 products,
              SDKs and interfaces people actually enjoy using. I write the code,
              and the docs that explain it.
            </p>
          </Fold>
          <Fold turn={bottomTurn} hinge="top" className="rounded-b-sm">
            <p className="letter-text">
              These days I work directly with clients, from first call to
              shipped product. I&apos;ve enclosed my four latest projects of{" "}
              {projectCount}. Keep the stamps.
            </p>
          </Fold>
        </motion.div>

        <motion.div
          style={back}
          className={`scene-back ${mail} pointer-events-none z-20`}
        >
          <Pocket />
          <motion.div
            style={{ opacity: backShade }}
            className="bg-ink absolute inset-0 rounded-lg"
          />
        </motion.div>

        <motion.div
          style={{ ...back, zIndex: flapZ }}
          className={`scene-back ${mail} pointer-events-none`}
        >
          <motion.div
            style={{
              height: `${FLAP * 100}%`,
              rotateX: flap,
              transformPerspective: "112.5rem",
            }}
            className="relative origin-top"
          >
            <motion.div
              style={{ visibility: outside }}
              className="absolute inset-0"
            >
              <FlapOutside />
            </motion.div>
            <motion.div
              style={{ visibility: inside }}
              className="absolute inset-0"
            >
              <FlapInside />
            </motion.div>
            <motion.div
              style={{ opacity: flapShade, clipPath: flapShape }}
              className="bg-ink absolute inset-0"
            />
          </motion.div>
        </motion.div>

        {/* Address side */}
        <motion.div
          data-hero-card
          style={{
            scale,
            rotate: tilt,
            rotateY: frontTurn,
            transformPerspective: "187.5rem",
            visibility: frontSeen,
          }}
          className={`scene-front ${mail} envelope-paper envelope-front text-paper tall:p-[4.5vw] z-40 flex flex-col justify-between rounded-lg p-5 md:p-[clamp(1.75rem,3vw,3.5rem)] [@media(max-height:30rem)]:p-4`}
        >
          <div className="flex items-start justify-between gap-6">
            <p className="tall:text-[clamp(0.8rem,3.4vw,1.75rem)] text-base leading-snug font-medium md:text-xl">
              Ankit Singh
              <br />
              Software developer
              <br />
              and DevRel, India
            </p>
            <motion.div
              data-hero-stamp
              initial={{ scale: 1.25, rotate: 9, opacity: 0 }}
              animate={{ scale: 1, rotate: 2.5, opacity: 1 }}
              transition={{
                type: "spring",
                stiffness: 190,
                damping: 20,
                delay: 0.25,
              }}
              className="tall:w-[21vw] relative w-[clamp(7.5rem,min(19vw,24svh),17rem)] shrink-0 [@media(max-height:30rem)]:w-20"
            >
              <div className="stamp-shadow">
                <div className="perf bg-paper p-[6%]">
                  <div className="bg-sky aspect-4/5 overflow-hidden">
                    <Image
                      src={portrait}
                      alt="Ankit Singh"
                      sizes="(min-width: 768px) 19vw, 260px"
                      preload
                      className="size-full object-cover mix-blend-multiply contrast-110 grayscale"
                    />
                  </div>
                </div>
              </div>
              <Cancellation />
            </motion.div>
          </div>

          <div>
            <h1 className="title tall:text-[12vw]! tall:text-balance text-[clamp(3.1rem,min(10.2vw,20svh),13rem)] text-wrap max-md:text-[clamp(2.5rem,min(14vw,11svh),7rem)] [@media(max-height:30rem)]:text-[min(5.6vw,12svh)]">
              I turn specs into shipped products
            </h1>
            <div className="tall:hidden mt-6 flex flex-wrap items-center justify-between gap-x-10 gap-y-5 md:mt-[clamp(0.75rem,3.5svh,2.5rem)] [@media(max-height:30rem)]:mt-3 [@media(max-height:30rem)]:flex-nowrap">
              <p
                data-hero-tagline
                className="max-w-[34ch] text-base leading-snug font-medium md:text-xl [@media(max-height:30rem)]:max-w-none"
              >
                {status}
              </p>
              {call}
            </div>
          </div>
          <motion.div
            style={{ opacity: frontShade }}
            className="bg-ink pointer-events-none absolute inset-0 rounded-lg"
          />
        </motion.div>

        {/* A landscape envelope leaves no room for these on a tall screen */}
        <motion.div
          style={{ opacity: besideOpacity, visibility: besideSeen }}
          className="scene-beside tall:flex absolute inset-x-6 hidden flex-col items-start gap-6"
        >
          <p className="max-w-[30ch] text-lg leading-snug font-medium md:text-2xl">
            {status}
          </p>
          {call}
        </motion.div>
      </div>
    </section>
  );
}
