"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";

const USER = "ankitzm";
const EVENT = "15min";
const CAL_LINK = `${USER}/${EVENT}`;
/** How far ahead to offer, in days. */
const RANGE = 60;

/** Wide enough for the calendar and its times side by side. */
const BESIDE = "(width >= 64rem)";

const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

type Slots = Record<string, { start: string }[]>;

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** Noon, so no time zone or clock change can move it to another day. */
const day = (key: string) => new Date(`${key}T12:00:00`);
const time = (start: string) =>
  new Date(start).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });

async function getSlots(signal: AbortSignal): Promise<Slots> {
  const end = new Date();
  end.setDate(end.getDate() + RANGE);
  const query = new URLSearchParams({
    username: USER,
    eventTypeSlug: EVENT,
    start: iso(new Date()),
    end: iso(end),
    timeZone: zone(),
  });
  const res = await fetch(`https://api.cal.com/v2/slots?${query}`, {
    signal,
    headers: { "cal-api-version": "2024-09-04" },
  });
  if (!res.ok) throw new Error(`Cal.com answered ${res.status}`);
  return ((await res.json()) as { data: Slots }).data;
}

async function book(start: string, form: FormData) {
  const text = (name: string) => String(form.get(name) ?? "").trim();
  const notes = text("notes");
  const res = await fetch("https://api.cal.com/v2/bookings", {
    method: "POST",
    headers: {
      "cal-api-version": "2026-02-25",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      start: new Date(start).toISOString(),
      username: USER,
      eventTypeSlug: EVENT,
      attendee: {
        name: text("name"),
        email: text("email"),
        timeZone: zone(),
      },
      ...(notes && { bookingFieldsResponses: { notes } }),
    }),
  });
  if (!res.ok) throw new Error(`Cal.com answered ${res.status}`);
}

const field =
  "border-ink/25 focus:border-cobalt mt-1.5 block w-full rounded-lg border px-4 text-base font-normal";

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
  const [month, setMonth] = useState<string>();
  const [picked, setPicked] = useState<string>();
  const [dayOpen, setDayOpen] = useState(false);
  const [slot, setSlot] = useState<string>();
  const [status, setStatus] = useState<"" | "sending" | "failed" | "booked">(
    "",
  );
  const [email, setEmail] = useState("");
  const steps = useRef<HTMLDivElement>(null);
  const step =
    status === "booked"
      ? "booked"
      : slot
        ? "details"
        : dayOpen
          ? "times"
          : "days";
  const before = useRef(step);

  // What was pressed is gone; put focus on what replaced it. On a phone that
  // may start above the screen, so bring it back into view.
  useEffect(() => {
    if (before.current === step) return;
    const from = before.current;
    before.current = step;
    // Side by side, picking a day replaces nothing.
    if (from === "days" && step === "times" && matchMedia(BESIDE).matches)
      return;
    const heading = steps.current?.querySelector<HTMLElement>(
      `[data-step="${step}"] h3`,
    );
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [step]);

  useEffect(() => {
    const abort = new AbortController();
    getSlots(abort.signal)
      .then(setSlots)
      .catch(() => abort.signal.aborted || setFailed(true));
    return () => abort.abort();
  }, []);

  const days = useMemo(
    () =>
      Object.keys(slots ?? {})
        .filter((d) => slots![d].length)
        .sort(),
    [slots],
  );
  const months = useMemo(
    () => [...new Set(days.map((d) => d.slice(0, 7)))],
    [days],
  );

  if (failed || (slots && !days.length))
    return (
      <div className="grid content-center justify-items-start gap-6">
        <p className="max-w-[26ch] text-2xl leading-tight font-semibold">
          {failed
            ? "Couldn't load my calendar here. You can still book on Cal.com."
            : "I'm fully booked for now. Check Cal.com for later dates."}
        </p>
        <a
          href={`https://cal.com/${CAL_LINK}`}
          target="_blank"
          rel="noreferrer"
          className="bg-cobalt text-paper rounded-full px-7 py-4 font-semibold"
        >
          Open Cal.com
        </a>
      </div>
    );

  if (!slots)
    return (
      <p role="status" className="grid place-content-center">
        Loading open times
      </p>
    );

  const date = picked ?? days[0];
  const shown = month ?? date.slice(0, 7);
  const at = months.indexOf(shown);
  const long = day(date).toLocaleDateString([], {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!slot || status === "sending") return;
    const form = new FormData(e.currentTarget);
    setStatus("sending");
    try {
      await book(slot, form);
      setEmail(String(form.get("email")));
      setStatus("booked");
    } catch {
      setStatus("failed");
    }
  };
  const back = () => {
    setSlot(undefined);
    setStatus("");
  };
  const most = Math.max(...days.map((d) => slots[d].length));
  const heading =
    "flex min-h-11 scroll-mt-2 items-center text-2xl font-semibold tracking-tight outline-none";

  const first = day(`${shown}-01`);
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0);
  const arrow =
    "hover:bg-mist grid size-11 cursor-pointer place-items-center rounded-full text-xl transition-colors disabled:cursor-default disabled:opacity-25 disabled:hover:bg-transparent";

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
        <div className="flex h-11 items-center justify-between">
          <h3 tabIndex={-1} className={`${heading} max-sm:text-xl`}>
            {first.toLocaleDateString([], { month: "long", year: "numeric" })}
          </h3>
          <div className="-mr-2 flex">
            <button
              type="button"
              aria-label="Previous month"
              disabled={at <= 0}
              onClick={() => setMonth(months[at - 1])}
              className={arrow}
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next month"
              disabled={at >= months.length - 1}
              onClick={() => setMonth(months[at + 1])}
              className={arrow}
            >
              →
            </button>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-7 grid-rows-[auto_repeat(6,1fr)] gap-1 text-center max-lg:flex-1 lg:gap-1.5">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <span key={d} className="text-ink-soft pb-2 text-sm">
              {d}
            </span>
          ))}
          {Array.from({ length: length.getDate() }, (_, i) => {
            const key = `${shown}-${String(i + 1).padStart(2, "0")}`;
            const free = Boolean(slots[key]?.length);
            return (
              <button
                key={key}
                type="button"
                disabled={!free}
                aria-pressed={key === date}
                aria-label={day(key).toLocaleDateString([], {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
                onClick={() => {
                  setPicked(key);
                  setDayOpen(true);
                  back();
                }}
                style={i ? undefined : { gridColumnStart: first.getDay() + 1 }}
                className="not-disabled:bg-mist not-disabled:hover:bg-sky aria-pressed:bg-cobalt! aria-pressed:text-paper disabled:text-ink-soft/50 grid w-full place-items-center rounded-lg font-semibold transition-colors not-disabled:cursor-pointer disabled:font-normal lg:aspect-square lg:max-h-14"
              >
                {i + 1}
              </button>
            );
          })}
        </div>
        <p className="text-ink-soft pt-4 text-sm lg:hidden">
          Pick a day to see its open times.
        </p>
      </div>

      <div className="*:[grid-area:1/1] max-lg:contents lg:grid">
        <div
          data-step="times"
          className={
            step === "times"
              ? ""
              : step === "days"
                ? "max-lg:invisible"
                : "invisible"
          }
        >
          <div className="flex items-center justify-between gap-4">
            <h3
              tabIndex={-1}
              className={`${heading} max-sm:min-h-14 max-sm:text-xl`}
            >
              {long}
            </h3>
            <button
              type="button"
              onClick={() => setDayOpen(false)}
              className="tap wipe shrink-0 font-semibold lg:hidden"
            >
              Change day
            </button>
          </div>
          <p className="text-ink-soft mt-5 pb-3 text-sm">
            Times are in your time zone, {zone().replaceAll("_", " ")}.
          </p>
          <ul className="grid grid-cols-4 gap-1.5">
            {/* As many cells as the busiest day, so every day is as tall. */}
            {Array.from({ length: most }, (_, i) => {
              const start = slots[date][i]?.start;
              if (!start) return <li key={i} aria-hidden className="h-11" />;
              return (
                <li key={i}>
                  <button
                    type="button"
                    data-slot
                    onClick={() => setSlot(start)}
                    className="border-ink/25 hover:bg-cobalt hover:border-cobalt hover:text-paper h-11 w-full cursor-pointer rounded-lg border text-[clamp(0.68rem,3.3vw,0.95rem)] font-medium whitespace-nowrap transition-colors"
                  >
                    {time(start)}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <form
          data-step="details"
          onSubmit={submit}
          className={`flex flex-col ${step === "details" ? "" : "invisible"}`}
        >
          <div className="flex items-center justify-between gap-4">
            <h3
              tabIndex={-1}
              className={`${heading} max-sm:min-h-14 max-sm:text-xl`}
            >
              {day(date).toLocaleDateString([], {
                weekday: "short",
                day: "numeric",
                month: "short",
              })}
              , {time(slot ?? slots[date][0].start)}
            </h3>
            <button
              type="button"
              disabled={status === "sending"}
              onClick={back}
              className="tap wipe shrink-0 font-semibold"
            >
              Change time
            </button>
          </div>
          <label className="mt-5 font-medium">
            Name
            <input
              name="name"
              required
              maxLength={100}
              autoComplete="name"
              className={`${field} h-12`}
            />
          </label>
          <label className="mt-4 font-medium">
            Email
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              className={`${field} h-12`}
            />
          </label>
          <label className="mt-4 flex flex-1 flex-col font-medium">
            What are you building? (optional)
            <textarea
              name="notes"
              maxLength={2000}
              className={`${field} min-h-20 flex-1 resize-none py-3`}
            />
          </label>
          <button
            type="submit"
            disabled={status === "sending"}
            className="bg-cobalt text-paper mt-5 h-12 cursor-pointer rounded-full px-7 font-semibold disabled:cursor-default disabled:opacity-60"
          >
            {status === "sending" ? "Booking" : "Book the call"}
          </button>
          {/* Two lines are kept free, so a failure doesn't push anything. */}
          <p role="status" className="text-ink-soft mt-3 min-h-10 text-sm">
            {status === "failed" ? (
              <>
                That didn&apos;t go through. Try another time, or{" "}
                <a
                  href={`https://cal.com/${CAL_LINK}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-ink font-semibold underline"
                >
                  book on Cal.com
                </a>
                .
              </>
            ) : (
              <>
                Cal.com sends the invite and handles your details.{" "}
                <a
                  href="https://cal.com/privacy"
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                >
                  Privacy policy
                </a>
              </>
            )}
          </p>
        </form>

        <div
          data-step="booked"
          className={`content-center ${step === "booked" ? "" : "invisible"}`}
        >
          <h3
            tabIndex={-1}
            className="title scroll-mt-2 text-5xl outline-none lg:text-6xl"
          >
            See you then
          </h3>
          {step === "booked" && slot && (
            <p className="mt-5 max-w-[34ch] text-lg wrap-anywhere">
              {long}, {time(slot)}. The invite with the video link is on its way
              to {email}.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
