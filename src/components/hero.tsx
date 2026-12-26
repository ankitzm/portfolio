"use client";

import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";

import { FlapInside, FlapOutside, Pocket } from "@/components/envelope";
import { Postmark } from "@/components/postmark";
import { flapShape } from "@/lib/paper";
import portrait from "../../public/portrait.jpeg";

/** Percent string from a scroll range. */
function usePercent(p: MotionValue<number>, at: number[], to: number[]) {
  return useTransform(useTransform(p, at, to), (v) => `${v}%`);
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
 * envelope turns over, its flap opens, and the letter is drawn out until it
 * fills the screen. Everything is a flat sheet with its own transform, tied
 * to scroll, so it runs backwards just as well.
 */
export function Hero({ projectCount }: { projectCount: number }) {
  const scene = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({
    target: scene,
    offset: ["start start", "end end"],
  });

  // 1. turn over
  const scale = useTransform(p, [0.03, 0.17], [1, 0.72]);
  const frontTurn = useTransform(p, [0.03, 0.18], [0, 90]);
  const frontSeen = useTransform(p, (v) => (v < 0.18 ? "visible" : "hidden"));
  const backTurn = useTransform(p, [0.18, 0.34], [-90, 0]);
  const backSeen = useTransform(p, (v) => (v < 0.18 ? "hidden" : "visible"));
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
  // 3. draw the letter out while the envelope drops away
  const envelopeY = usePercent(p, [0.18, 0.34, 0.54, 0.84], [0, 24, 24, 150]);
  const letterY = usePercent(p, [0.54, 0.84], [24, 0]);
  const letterScale = useTransform(p, [0.54, 0.84], [0.67, 1]);
  const letterSeen = useTransform(p, (v) => (v < 0.35 ? "hidden" : "visible"));

  const back = {
    y: envelopeY,
    scale,
    rotateY: backTurn,
    transformPerspective: 3000,
    visibility: backSeen,
  };
  const sheet =
    "absolute inset-x-3 top-2 bottom-5 md:inset-x-[clamp(1.5rem,3vw,3.5rem)] md:top-5 md:bottom-[clamp(1.75rem,4svh,3rem)]";

  return (
    <section ref={scene} className="scene relative h-[340svh]">
      <div className="scene-stage sticky top-(--bar) h-[calc(100svh-var(--bar))] overflow-clip">
        {/* Inside of the envelope */}
        <motion.div
          style={back}
          className={`scene-back ${sheet} envelope-paper envelope-inside ground-shadow rounded-lg`}
        />

        {/* The letter */}
        <motion.div
          style={{ y: letterY, scale: letterScale, visibility: letterSeen }}
          className={`scene-letter ${sheet} letter-paper z-10 flex flex-col justify-between gap-8 rounded-sm p-6 md:p-[clamp(2rem,4.5vw,5rem)]`}
        >
          <p className="title text-[clamp(2.75rem,min(8vw,15svh),8.5rem)]">
            Hello, I&apos;m Ankit
          </p>
          <div className="grid gap-6 text-[clamp(1.15rem,min(2.75vw,4.5svh),3rem)] leading-[1.2] font-medium tracking-[-0.015em] text-pretty max-md:text-[clamp(1.05rem,min(5.4vw,2.9svh),1.75rem)] md:grid-cols-2 md:gap-[6vw]">
            <p>
              For more than four years I&apos;ve been building web3 products,
              SDKs and interfaces people actually enjoy using. I write the code,
              and the docs that explain it.
            </p>
            <p>
              These days I work directly with clients, from first call to
              shipped product. I&apos;ve enclosed my four latest projects of{" "}
              {projectCount}. Keep the stamps.
            </p>
          </div>
        </motion.div>

        <motion.div
          style={back}
          className={`scene-back ${sheet} pointer-events-none z-20`}
        >
          <Pocket />
          <motion.div
            style={{ opacity: backShade }}
            className="bg-ink absolute inset-0 rounded-lg"
          />
        </motion.div>

        <motion.div
          style={{ ...back, zIndex: flapZ }}
          className={`scene-back ${sheet} pointer-events-none`}
        >
          <motion.div
            style={{ rotateX: flap, transformPerspective: 1800 }}
            className="relative h-[60%] origin-top"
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
            transformPerspective: 3000,
            visibility: frontSeen,
          }}
          className={`scene-front ${sheet} envelope-paper envelope-front text-paper z-40 flex flex-col justify-between rounded-lg p-5 md:p-[clamp(1.75rem,3vw,3.5rem)] [@media(max-height:30rem)]:p-4`}
        >
          <div className="flex items-start justify-between gap-6">
            <p className="text-base leading-snug font-medium md:text-xl">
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
              className="relative w-[clamp(7.5rem,min(19vw,24svh),17rem)] shrink-0 [@media(max-height:30rem)]:w-20"
            >
              <div className="stamp-shadow">
                <div className="perf bg-paper p-[6%]">
                  <div className="bg-sky aspect-4/5 overflow-hidden">
                    <Image
                      src={portrait}
                      alt="Ankit Singh"
                      sizes="(min-width: 768px) 460px, 260px"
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
            <h1 className="title text-[clamp(3.1rem,min(10.2vw,20svh),13rem)] text-wrap max-md:text-[clamp(2.5rem,min(14vw,11svh),7rem)] [@media(max-height:30rem)]:text-[min(5.6vw,12svh)]">
              I turn specs into shipped products
            </h1>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-x-10 gap-y-5 md:mt-[clamp(0.75rem,3.5svh,2.5rem)]">
              <p
                data-hero-tagline
                className="max-w-[34ch] text-base leading-snug font-medium md:text-xl [@media(max-height:30rem)]:max-w-none"
              >
                Open to freelance and full-time work. Scroll to open the letter.
              </p>
              <Link
                href="/#booking"
                className="bg-paper text-ink hover:bg-ink hover:text-paper rounded-full px-7 py-4 font-semibold transition-colors md:text-lg"
              >
                Book a call
              </Link>
            </div>
          </div>
          <motion.div
            style={{ opacity: frontShade }}
            className="bg-ink pointer-events-none absolute inset-0 rounded-lg"
          />
        </motion.div>
      </div>
    </section>
  );
}
