"use client";

import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef, type PointerEvent } from "react";

import { nav, socials } from "@/lib/site";
import sea from "../../public/footer/sea.webp";
import ship from "../../public/footer/ship.webp";
import swell from "../../public/footer/swell.webp";

const link = "tap inline-block py-1.5 underline-offset-4 hover:underline";

/**
 * Night at sea. The lighthouse sweeps on its own, and turns to the cursor
 * when there is one; lettering stays dim until the beam crosses it. The ship
 * sails in as the page ends.
 */
export function Footer() {
  const footer = useRef<HTMLElement>(null);
  const lamp = useRef<HTMLDivElement>(null);
  const aimed = useRef(false);
  const seen = useInView(footer);
  const reduced = useReducedMotion();

  // Degrees above the horizon, pointing left.
  const aim = useMotionValue(16);
  const angle = useSpring(aim, { stiffness: 38, damping: 15 });
  useAnimationFrame((ms) => {
    if (seen && !aimed.current && !reduced)
      aim.set(15 + 17 * Math.sin(ms / 2600));
  });
  const follow = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || reduced || !lamp.current) return;
    aimed.current = true;
    const at = lamp.current.getBoundingClientRect();
    const deg =
      (Math.atan2(at.top - e.clientY, at.left - e.clientX) * 180) / Math.PI;
    aim.set(Math.min(75, Math.max(-14, deg)));
  };

  const { scrollYProgress } = useScroll({
    target: footer,
    offset: ["start end", "end end"],
  });
  const sail = useTransform(scrollYProgress, [0.2, 1], ["-16%", "0%"]);

  return (
    <footer
      ref={footer}
      onPointerMove={follow}
      onPointerLeave={() => (aimed.current = false)}
      className="bg-ink text-paper relative isolate overflow-clip"
    >
      <div className="gutter pt-16 md:pt-[clamp(4rem,6vw,7rem)]">
        <p className="title text-night text-[clamp(3.4rem,17.5vw,6rem)] md:text-[12.4vw] md:whitespace-nowrap">
          Everything ships
        </p>
        <div className="mt-10 flex flex-wrap gap-x-16 gap-y-8 text-lg font-medium md:mt-[2.5vw] md:gap-x-24">
          <ul>
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={link}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul>
            {socials.map((social) => (
              <li key={social.href}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className={link}
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Phones look at the lighthouse end of the same sea, closer up. */}
      <div className="pointer-events-none relative ml-[-75%] w-[175%] md:mt-[-9vw] md:ml-0 md:w-full">
        <Image
          src={sea}
          alt=""
          sizes="(min-width: 768px) 100vw, 175vw"
          className="w-full"
        />
        <motion.div
          style={{ x: sail }}
          className="absolute top-[26.5%] left-[22%] w-[46.9%] md:left-[5%]"
        >
          <Image
            src={ship}
            alt=""
            sizes="(min-width: 768px) 47vw, 82vw"
            className="bob w-full"
          />
        </motion.div>
        <Image
          src={swell}
          alt=""
          sizes="(min-width: 768px) 100vw, 175vw"
          className="swell absolute inset-0 w-full"
        />
        <div ref={lamp} className="absolute top-[9.6%] left-[93.1%]">
          <div className="lamp-glow absolute size-[clamp(5rem,11vw,12rem)] -translate-1/2" />
          <motion.div
            style={{ rotate: angle }}
            className="beam absolute top-[-45vw] right-0 h-[90vw] w-[200vw] origin-right md:w-[125vw]"
          />
        </div>
      </div>
      <p className="gutter relative -mt-4 pb-6 text-sm">
        © {new Date().getFullYear()} Ankit Singh
      </p>
    </footer>
  );
}
