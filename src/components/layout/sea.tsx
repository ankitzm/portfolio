"use client";

import {
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import * as m from "motion/react-m";
import Image from "next/image";
import { useRef, type PointerEvent, type ReactNode } from "react";

import sea from "@/assets/footer/sea.webp";
import ship from "@/assets/footer/ship.webp";
import swell from "@/assets/footer/swell.webp";

/**
 * Night at sea. The lighthouse sweeps on its own, and turns to the cursor
 * when there is one; lettering stays dim until the beam crosses it. The ship
 * sails in as the page ends.
 */
export function Sea({ children }: { children: ReactNode }) {
  const night = useRef<HTMLDivElement>(null);
  const lamp = useRef<HTMLDivElement>(null);
  const aimed = useRef(false);
  const seen = useInView(night);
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
    target: night,
    offset: ["start end", "end end"],
  });
  const sail = useTransform(scrollYProgress, [0.2, 1], ["-16%", "0%"]);

  return (
    <div
      ref={night}
      onPointerMove={follow}
      onPointerLeave={() => (aimed.current = false)}
    >
      {children}
      {/* Phones look at the lighthouse end of the same sea, closer up. */}
      <div className="pointer-events-none relative ml-[-75%] w-[175%] md:mt-[-9vw] md:ml-0 md:w-full">
        <Image
          src={sea}
          alt=""
          sizes="(min-width: 768px) 100vw, 175vw"
          className="w-full"
        />
        <m.div
          style={{ x: sail }}
          className="absolute top-[26.5%] left-[22%] w-[46.9%] md:left-[5%]"
        >
          <Image
            src={ship}
            alt=""
            sizes="(min-width: 768px) 47vw, 82vw"
            className="bob w-full"
          />
        </m.div>
        <Image
          src={swell}
          alt=""
          sizes="(min-width: 768px) 100vw, 175vw"
          className="swell absolute inset-0 w-full"
        />
        <div ref={lamp} className="absolute top-[9.6%] left-[93.1%]">
          <div className="lamp-glow absolute size-[clamp(5rem,11vw,12rem)] -translate-1/2" />
          <m.div
            style={{ rotate: angle }}
            className="beam absolute top-[-45vw] right-0 h-[90vw] w-[200vw] origin-right md:w-[125vw]"
          />
        </div>
      </div>
    </div>
  );
}
