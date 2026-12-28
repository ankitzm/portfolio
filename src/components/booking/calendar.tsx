import { useState } from "react";

import { day, longDay, type Slots } from "./cal";
import { StepHeading } from "./step";

const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const arrow =
  "hover:bg-mist grid size-11 cursor-pointer place-items-center rounded-full text-xl transition-colors disabled:cursor-default disabled:opacity-25 disabled:hover:bg-transparent";

/** One month at a time; days with open times can be picked. */
export function Calendar({
  slots,
  days,
  date,
  onPick,
}: {
  slots: Slots;
  /** The days with open times, in order. */
  days: string[];
  date: string;
  onPick: (day: string) => void;
}) {
  const [month, setMonth] = useState(date.slice(0, 7));
  const months = [...new Set(days.map((d) => d.slice(0, 7)))];
  const at = months.indexOf(month);
  const first = day(`${month}-01`);
  const length = new Date(
    first.getFullYear(),
    first.getMonth() + 1,
    0,
  ).getDate();

  return (
    <>
      <div className="flex h-11 items-center justify-between">
        <StepHeading>
          {first.toLocaleDateString([], { month: "long", year: "numeric" })}
        </StepHeading>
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
        {WEEK.map((name) => (
          <span key={name} className="text-ink-soft pb-2 text-sm">
            {name}
          </span>
        ))}
        {Array.from({ length }, (_, i) => {
          const key = `${month}-${String(i + 1).padStart(2, "0")}`;
          return (
            <button
              key={key}
              type="button"
              disabled={!slots[key]?.length}
              aria-pressed={key === date}
              aria-label={longDay(key)}
              onClick={() => onPick(key)}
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
    </>
  );
}
