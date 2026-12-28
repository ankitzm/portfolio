import * as m from "motion/react-m";
import Image from "next/image";
import Link from "next/link";

import portrait from "@/assets/portrait.jpeg";
import { Postmark } from "@/components/postmark";

export const STATUS =
  "Open to freelance and full\u2011time work. Scroll to open the letter.";

export function CallLink() {
  return (
    <Link
      href="/#booking"
      className="bg-paper text-ink hover:bg-ink hover:text-paper tall:bg-ink tall:text-paper tall:hover:bg-vermilion pill shrink-0 md:text-lg [@media(max-height:30rem)]:py-3"
    >
      Book a call
    </Link>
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

/** What is written on the front: sender, stamp, and the pitch. */
export function AddressSide() {
  return (
    <>
      <div className="flex items-start justify-between gap-6">
        <p className="tall:text-[clamp(0.8rem,3.4vw,1.75rem)] text-base leading-snug font-medium md:text-xl">
          Ankit Singh
          <br />
          Software developer
          <br />
          and DevRel, India
        </p>
        <m.div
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
        </m.div>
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
            {STATUS}
          </p>
          <CallLink />
        </div>
      </div>
    </>
  );
}
