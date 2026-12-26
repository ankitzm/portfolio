"use client";

import { useEffect, useRef, useState } from "react";

import { Picker } from "@/components/picker";
import { Ticket } from "@/components/ticket";

/** The ticket, and the calendar it was lying on. */
export function Booking() {
  const [stage, setStage] = useState<"ticket" | "torn" | "open">("ticket");
  const calendar = useRef<HTMLDivElement>(null);

  // The ticket's button had focus and is going away; hand it on.
  useEffect(() => {
    if (stage === "torn") calendar.current?.focus({ preventScroll: true });
  }, [stage]);

  return (
    <div className="ticket relative mx-auto max-w-6xl">
      {/* Loads under the ticket so it is ready, and always takes its space:
          the ticket is cut to its size, so tearing it moves nothing. */}
      <div
        ref={calendar}
        tabIndex={-1}
        className={`bg-paper grid min-h-(--height) rounded-lg p-5 outline-none sm:p-8 lg:p-12 ${stage === "ticket" ? "invisible" : "fade-in"}`}
      >
        <Picker />
      </div>
      {stage !== "open" && (
        <Ticket
          onTorn={() => setStage("torn")}
          onGone={() => setStage("open")}
        />
      )}
    </div>
  );
}
