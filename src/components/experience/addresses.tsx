import type { ReactNode } from "react";

import { ExternalLink } from "@/components/external-link";
import { Postmark } from "@/components/postmark";
import { Press, Reveal } from "@/components/reveal";
import type { Experience } from "@/content";

/** Renders the [label](href) links used in experience bullets. */
function inline(text: string): ReactNode[] {
  return text.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
    const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    return m ? (
      <ExternalLink key={i} href={m[2]} className="wipe font-semibold">
        {m[1]}
      </ExternalLink>
    ) : (
      part
    );
  });
}

/** The freelance entry has no company; its role carries the name. */
const place = (e: Experience) =>
  e.company.replace(" · ", "\u00a0· ") || "Freelance";
const role = (e: Experience) => (e.company ? e.role : "Independent");

/** Places worked, newest first: one line each. */
export function AddressList({ entries }: { entries: Experience[] }) {
  return (
    <ul className="border-ink border-b">
      {entries.map((e) => (
        <li
          key={place(e)}
          className="border-ink grid gap-x-8 gap-y-2 border-t py-5 md:grid-cols-[minmax(0,1fr)_16rem_15rem] md:items-baseline md:py-7"
        >
          <h3 className="title text-[clamp(2rem,4.6vw,4.75rem)]">{place(e)}</h3>
          <p className="font-medium md:text-lg">{role(e)}</p>
          <p className="md:text-right md:text-lg">{e.date}</p>
        </li>
      ))}
    </ul>
  );
}

/** The same places in full, each cancelled with its own postmark. */
export function AddressBook({ entries }: { entries: Experience[] }) {
  return (
    <ol>
      {entries.map((e, i) => {
        const [from, to] = e.date.split(" - ");
        return (
          <li
            key={place(e)}
            className="border-ink border-t py-12 md:py-[clamp(4rem,7vw,7rem)]"
          >
            <article className="grid grid-cols-1 gap-x-[6vw] gap-y-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
              <div className="flex items-start justify-between gap-4 md:flex-col md:gap-6">
                <Reveal above={!i}>
                  <h2 className="title text-[clamp(2.5rem,5.6vw,6rem)]">
                    {place(e)}
                  </h2>
                  <p className="mt-4 text-lg font-medium md:text-xl">
                    {role(e)}
                  </p>
                  <p className="mt-1 md:text-lg">{e.date}</p>
                </Reveal>
                <Press className="w-[24vw] max-w-24 shrink-0 md:w-40 md:max-w-none">
                  <Postmark
                    place={place(e)}
                    date={[
                      from.replace(/^(\w{3})\w*/, "$1"),
                      to.replace(/^(?!Present)(\w{3})\w*/, "$1"),
                    ]}
                  />
                </Press>
              </div>
              <Reveal delay={0.08} above={!i}>
                <ul className="space-y-5 text-lg leading-normal md:text-xl md:leading-normal">
                  {e.description.map((line) => (
                    <li key={line}>{inline(line)}</li>
                  ))}
                </ul>
                <p className="mt-8 leading-relaxed font-medium">
                  {e.skills.join(", ")}
                </p>
              </Reveal>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
