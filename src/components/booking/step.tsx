import type { ReactNode } from "react";

/** The picker's screens. Exactly one is current; see picker.tsx. */
export type Step = "days" | "times" | "details" | "booked";

const heading =
  "flex min-h-11 scroll-mt-2 items-center text-2xl font-semibold tracking-tight outline-none max-sm:text-xl";

/** What a step is about. Takes focus when its step replaces another. */
export function StepHeading({ children }: { children: ReactNode }) {
  return (
    <h3 tabIndex={-1} className={heading}>
      {children}
    </h3>
  );
}

/** A heading with the way back beside it. */
export function StepHeader({
  title,
  back,
  onBack,
  disabled,
  className = "",
}: {
  title: ReactNode;
  back: string;
  onBack: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 max-sm:min-h-14">
      <StepHeading>{title}</StepHeading>
      <button
        type="button"
        disabled={disabled}
        onClick={onBack}
        className={`tap wipe shrink-0 font-semibold ${className}`}
      >
        {back}
      </button>
    </div>
  );
}
