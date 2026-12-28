import { longDay, time, zone, type Slots } from "./cal";
import { StepHeader } from "./step";

/** The open times of one day. */
export function Times({
  slots,
  date,
  onPick,
  onBack,
}: {
  slots: Slots;
  date: string;
  onPick: (start: string) => void;
  onBack: () => void;
}) {
  // As many cells as the busiest day, so every day is as tall.
  const most = Math.max(...Object.values(slots).map((day) => day.length));
  return (
    <>
      <StepHeader
        title={longDay(date)}
        back="Change day"
        onBack={onBack}
        className="lg:hidden"
      />
      <p className="text-ink-soft mt-5 pb-3 text-sm">
        Times are in your time zone, {zone().replaceAll("_", " ")}.
      </p>
      <ul className="grid grid-cols-4 gap-1.5">
        {Array.from({ length: most }, (_, i) => {
          const start = slots[date][i]?.start;
          if (!start) return <li key={i} aria-hidden className="h-11" />;
          return (
            <li key={i}>
              <button
                type="button"
                data-slot
                onClick={() => onPick(start)}
                className="border-ink/25 hover:bg-cobalt hover:border-cobalt hover:text-paper h-11 w-full cursor-pointer rounded-lg border text-[clamp(0.68rem,3.3vw,0.95rem)] font-medium whitespace-nowrap transition-colors"
              >
                {time(start)}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
