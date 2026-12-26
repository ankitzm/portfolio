"use client";

import Cal, { getCalApi } from "@calcom/embed-react";
import { useEffect, useMemo, useState } from "react";

const USER = "ankitzm";
const EVENT = "15min";
const CAL_LINK = `${USER}/${EVENT}`;
/** How far ahead to offer, in days. */
const RANGE = 60;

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
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  const res = await fetch(`https://api.cal.com/v2/slots?${query}`, {
    signal,
    headers: { "cal-api-version": "2024-09-04" },
  });
  if (!res.ok) throw new Error(`Cal.com answered ${res.status}`);
  return ((await res.json()) as { data: Slots }).data;
}

/**
 * Day and time in our own markup, from Cal.com's public availability; Cal's
 * embed takes over for the details form only. Its full calendar scrolls
 * inside itself at every size, which can't be styled away from out here.
 */
export function Picker() {
  const [slots, setSlots] = useState<Slots>();
  const [failed, setFailed] = useState(false);
  const [month, setMonth] = useState<string>();
  const [picked, setPicked] = useState<string>();
  const [slot, setSlot] = useState<string>();

  useEffect(() => {
    const abort = new AbortController();
    getSlots(abort.signal)
      .then(setSlots)
      .catch(() => abort.signal.aborted || setFailed(true));
    // Also warms the embed script for the last step.
    getCalApi({ namespace: EVENT }).then((cal) => {
      const brand = getComputedStyle(document.documentElement)
        .getPropertyValue("--color-cobalt")
        .trim();
      cal("ui", {
        theme: "light",
        // Our own heading already says when.
        hideEventTypeDetails: true,
        cssVarsPerTheme: {
          light: { "cal-brand": brand },
          dark: { "cal-brand": brand },
        },
      });
    });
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
      <div className="grid min-h-(--height) content-center justify-items-start gap-6">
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
      <p role="status" className="grid min-h-(--height) place-content-center">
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

  if (slot)
    return (
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
          <h3 className="text-2xl font-semibold tracking-tight">
            {long}, {time(slot)}
          </h3>
          <button
            type="button"
            onClick={() => setSlot(undefined)}
            className="tap wipe font-semibold"
          >
            Change time
          </button>
        </div>
        {/* No height and no overflow: the embed sizes itself to its form. */}
        <div className="mt-6 min-h-120">
          <Cal
            namespace={EVENT}
            calLink={CAL_LINK}
            style={{ width: "100%" }}
            config={{
              layout: "month_view",
              slot,
              date,
              month: date.slice(0, 7),
            }}
          />
        </div>
      </div>
    );

  const first = day(`${shown}-01`);
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0);
  const arrow =
    "hover:bg-mist grid size-11 cursor-pointer place-items-center rounded-full text-xl transition-colors disabled:cursor-default disabled:opacity-25 disabled:hover:bg-transparent";

  return (
    <div className="grid gap-x-14 gap-y-10 lg:grid-cols-2">
      <div>
        <div className="flex h-11 items-center justify-between">
          <h3 className="text-2xl font-semibold tracking-tight">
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
        <div className="mt-5 grid grid-cols-7 gap-1 text-center lg:gap-1.5">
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
                onClick={() => setPicked(key)}
                style={i ? undefined : { gridColumnStart: first.getDay() + 1 }}
                className="not-disabled:bg-mist not-disabled:hover:bg-sky aria-pressed:bg-cobalt! aria-pressed:text-paper disabled:text-ink-soft/50 grid aspect-square max-h-14 w-full place-items-center rounded-lg font-semibold transition-colors not-disabled:cursor-pointer disabled:font-normal"
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="flex h-11 items-center text-2xl font-semibold tracking-tight">
          {long}
        </h3>
        <ul className="mt-5 grid grid-cols-3 gap-1.5 sm:grid-cols-4">
          {slots[date].map(({ start }) => (
            <li key={start}>
              <button
                type="button"
                data-slot
                onClick={() => setSlot(start)}
                className="border-ink/25 hover:bg-cobalt hover:border-cobalt hover:text-paper min-h-11 w-full cursor-pointer rounded-lg border text-[0.95rem] font-medium whitespace-nowrap transition-colors"
              >
                {time(start)}
              </button>
            </li>
          ))}
        </ul>
        <p className="text-ink-soft mt-5 text-sm">
          Times are in your time zone,{" "}
          {Intl.DateTimeFormat()
            .resolvedOptions()
            .timeZone.replaceAll("_", " ")}
          .
        </p>
      </div>
    </div>
  );
}
