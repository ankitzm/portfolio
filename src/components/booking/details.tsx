import type { FormEvent } from "react";

import { ExternalLink } from "@/components/external-link";
import { CAL_URL, day, time } from "./cal";
import { StepHeader } from "./step";

const field =
  "border-ink/25 focus:border-cobalt mt-1.5 block w-full rounded-lg border px-4 text-base font-normal";

export type Guest = { name: string; email: string; notes: string };

/** Who is calling, and about what. */
export function Details({
  date,
  start,
  status,
  onSubmit,
  onBack,
}: {
  date: string;
  start: string;
  status: "idle" | "sending" | "failed";
  onSubmit: (guest: Guest) => void;
  onBack: () => void;
}) {
  const sending = status === "sending";
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const form = new FormData(e.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    onSubmit({
      name: text("name"),
      email: text("email"),
      notes: text("notes"),
    });
  };
  const short = day(date).toLocaleDateString([], {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  return (
    <form onSubmit={submit} className="flex h-full flex-col">
      <StepHeader
        title={`${short}, ${time(start)}`}
        back="Change time"
        disabled={sending}
        onBack={onBack}
      />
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
        disabled={sending}
        className="bg-cobalt text-paper mt-5 h-12 cursor-pointer rounded-full px-7 font-semibold disabled:cursor-default disabled:opacity-60"
      >
        {sending ? "Booking" : "Book the call"}
      </button>
      {/* Two lines are kept free, so a failure doesn't push anything. */}
      <p role="status" className="text-ink-soft mt-3 min-h-10 text-sm">
        {status === "failed" ? (
          <>
            That didn&apos;t go through. Try another time, or{" "}
            <ExternalLink
              href={CAL_URL}
              className="text-ink font-semibold underline"
            >
              book on Cal.com
            </ExternalLink>
            .
          </>
        ) : (
          <>
            Cal.com sends the invite and handles your details.{" "}
            <ExternalLink href="https://cal.com/privacy" className="underline">
              Privacy policy
            </ExternalLink>
          </>
        )}
      </p>
    </form>
  );
}
