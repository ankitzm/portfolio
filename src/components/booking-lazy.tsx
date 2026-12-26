"use client";

import { useInView } from "motion/react";
import dynamic from "next/dynamic";
import { useRef } from "react";
import { preconnect } from "react-dom";

// Keep the ticket and picker out of the initial bundle, and ask Cal.com for
// open times only once the booking section nears the viewport.
const Booking = dynamic(
  () => import("@/components/booking").then((m) => m.Booking),
  {
    ssr: false,
    loading: () => <div className="ticket h-(--height)" aria-busy="true" />,
  },
);

export function BookingLazy() {
  // SSR-hoisted into <head> (this wrapper renders on the server; Booking does
  // not), so the connection is warm before the picker asks for times.
  preconnect("https://api.cal.com", { crossOrigin: "anonymous" });

  const ref = useRef<HTMLDivElement>(null);
  const show = useInView(ref, { once: true, margin: "600px" });

  return (
    <div ref={ref}>
      {show ? <Booking /> : <div className="ticket h-(--height)" />}
    </div>
  );
}
