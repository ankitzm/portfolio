import type { Metadata } from "next";

import { AddressBook } from "@/components/addresses";
import { getExperience } from "@/lib/data";

export const metadata: Metadata = {
  title: "Experience — Ankit Singh",
  description:
    "Work history across Bytebell, Router Protocol, ThirdFi and more since 2021.",
};

export default async function ExperiencePage() {
  const entries = await getExperience();

  return (
    <main className="bg-sky gutter pt-[clamp(3rem,7vw,7rem)] pb-[clamp(2rem,4vw,4rem)]">
      <h1 className="title text-[clamp(3.5rem,13vw,15rem)]">
        Previous addresses
      </h1>
      <p className="mt-6 mb-14 max-w-[36ch] text-lg leading-snug font-medium md:mb-24 md:text-2xl">
        {entries.length} places I&apos;ve worked since 2021, newest first.
      </p>
      <AddressBook entries={entries} />
    </main>
  );
}
