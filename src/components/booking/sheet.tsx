"use client";

import * as m from "motion/react-m";
import type { CSSProperties } from "react";

import { tornBottom, tornRight } from "@/lib/paper";

const details = [
  ["Length", "15 min"],
  ["Where", "Google Meet"],
  ["Fare", "Free"],
] as const;

/** The part of the ticket you keep. */
export function Sheet() {
  return (
    <div
      className="ticket-paper ticket-sheet flex h-[calc(100%+0.5rem)] flex-col rounded-t-lg p-5 pb-8 sm:p-8 sm:pb-11 lg:-mr-2 lg:h-full lg:rounded-l-lg lg:rounded-tr-none lg:p-12 lg:pr-16"
      style={
        {
          "--torn-bottom": tornBottom,
          "--torn-right": tornRight,
        } as CSSProperties
      }
    >
      <p className="text-ink-soft font-medium lg:text-lg">
        Discovery call, first class
      </p>
      <p className="title mt-4 text-[clamp(2rem,10.5vw,3rem)] lg:text-7xl">
        Let&apos;s make Beautiful Products
      </p>
      <div className="flex flex-1 items-center gap-3 font-semibold lg:gap-5 lg:text-xl">
        Ankit
        <span className="border-ink/50 relative h-0 flex-1 border-t-2 border-dotted">
          <m.span
            initial={{ x: "-44%" }}
            whileInView={{ x: "0%" }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1.8, ease: [0.3, 0, 0.1, 1] }}
            className="absolute inset-x-0 -top-3.5"
          >
            <svg
              viewBox="0 0 24 24"
              className="bg-paper mx-auto box-content size-6 px-2"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M22 2 2 9.6l6.4 2.7L18 6l-7.3 8.1.3 6.4 3.3-4.3 4.4 2.3z" />
            </svg>
          </m.span>
        </span>
        You
      </div>
      <dl className="border-ink/50 grid gap-x-4 gap-y-2 border-t-2 border-dotted pt-5 lg:grid-cols-3">
        {details.map(([label, value]) => (
          <div key={label} className="flex justify-between lg:block">
            <dt className="text-ink-soft text-sm lg:text-base">{label}</dt>
            <dd className="font-semibold lg:text-xl">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
