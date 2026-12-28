"use client";

import { useEffect, useRef, useState } from "react";

import { ExternalLink } from "@/components/external-link";
import { book, CAL_URL, getSlots, longDay, time, type Slots } from "./cal";
import { Calendar } from "./calendar";
import { Details, type Guest } from "./details";
import type { Step } from "./step";
import { Times } from "./times";

/** Wide enough for the calendar and its times side by side. */
const BESIDE = "(width >= 64rem)";

/** Moves focus to the step that replaced the one just used. */
function useStepFocus(step: Step) {
  const steps = useRef<HTMLDivElement>(null);
  const before = useRef(step);
  useEffect(() => {
    const from = before.current;
    before.current = step;
    if (from === step) return;
    // Side by side, picking a day replaces nothing.
    if (from === "days" && step === "times" && matchMedia(BESIDE).matches)
      return;
    const heading = steps.current?.querySelector<HTMLElement>(
      `[data-step="${step}"] h3`,
    );
    heading?.focus({ preventScroll: true });
    // On a phone the new step may start above the screen.
    heading?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [step]);
  return steps;
}

/**
 * Books through Cal.com's public API, in our own markup: its embed scrolls
 * inside itself and changes height at every step. Here times, form and
 * confirmation share one grid cell, all laid out from the start, so no step
 * can move the page. The calendar stays put beside them, or on a small
 * screen shares the cell too, as a step of its own.
 */
export function Picker() {
  const [slots, setSlots] = useState<Slots>();
  const [failed, setFailed] = useState(false);
  const [step, setStep] = useState<Step>("days");
  const [picked, setPicked] = useState<string>();
  const [slot, setSlot] = useState<string>();
  const [status, setStatus] = useState<"idle" | "sending" | "failed">("idle");
  const [email, setEmail] = useState("");
  const steps = useStepFocus(step);

  useEffect(() => {
    const abort = new AbortController();
    getSlots(abort.signal)
      .then(setSlots)
      .catch(() => abort.signal.aborted || setFailed(true));
    return () => abort.abort();
  }, []);

  const days = Object.keys(slots ?? {})
    .filter((d) => slots![d].length)
    .sort();

  if (failed || (slots && !days.length))
    return (
      <div className="grid content-center justify-items-start gap-6">
        <p className="max-w-[26ch] text-2xl leading-tight font-semibold">
          {failed
            ? "Couldn't load my calendar here. You can still book on Cal.com."
            : "I'm fully booked for now. Check Cal.com for later dates."}
        </p>
        <ExternalLink href={CAL_URL} className="pill bg-cobalt text-paper">
          Open Cal.com
        </ExternalLink>
      </div>
    );

  if (!slots)
    return (
      <p role="status" className="grid place-content-center">
        Loading open times
      </p>
    );

  const date = picked ?? days[0];
  const start = slot ?? slots[date][0].start;

  const toTimes = () => {
    setSlot(undefined);
    setStatus("idle");
    setStep("times");
  };
  const submit = async (guest: Guest) => {
    setStatus("sending");
    try {
      await book(start, guest);
      setEmail(guest.email);
      setStatus("idle");
      setStep("booked");
    } catch {
      setStatus("failed");
    }
  };
  const only = (name: Step) => (step === name ? "" : "invisible");

  return (
    <div
      ref={steps}
      className="grid gap-x-14 max-lg:*:[grid-area:1/1] lg:grid-cols-2"
    >
      <div
        data-step="days"
        inert={status === "sending" || step === "booked"}
        className={`flex flex-col ${step === "days" ? "" : "max-lg:invisible"}`}
      >
        <Calendar
          slots={slots}
          days={days}
          date={date}
          onPick={(day) => {
            setPicked(day);
            toTimes();
          }}
        />
      </div>

      <div className="*:[grid-area:1/1] max-lg:contents lg:grid">
        {/* Beside the calendar, the first open day's times already show. */}
        <div
          data-step="times"
          className={step === "days" ? "max-lg:invisible" : only("times")}
        >
          <Times
            slots={slots}
            date={date}
            onPick={(start) => {
              setSlot(start);
              setStep("details");
            }}
            onBack={() => setStep("days")}
          />
        </div>
        <div data-step="details" className={only("details")}>
          <Details
            date={date}
            start={start}
            status={status}
            onSubmit={submit}
            onBack={toTimes}
          />
        </div>
        <div data-step="booked" className={`content-center ${only("booked")}`}>
          <h3
            tabIndex={-1}
            className="title scroll-mt-2 text-5xl outline-none lg:text-6xl"
          >
            See you then
          </h3>
          {step === "booked" && (
            <p className="mt-5 max-w-[34ch] text-lg wrap-anywhere">
              {longDay(date)}, {time(start)}. The invite with the video link is
              on its way to {email}.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
