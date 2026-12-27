import Link from "next/link";
import { preload } from "react-dom";

import paper from "@/assets/paper.webp";
import { AddressList } from "@/components/experience/addresses";
import { BookingLazy } from "@/components/booking/booking-lazy";
import { Enclosures } from "@/components/projects/enclosures";
import { StampFan } from "@/components/projects/stamp-fan";
import { Hero } from "@/components/hero/hero";
import { experience, projects } from "@/content";

const latest = projects.slice(0, 4);

export default function Home() {
  // The envelope is the first thing on screen, and its paper is only named
  // in the stylesheet, where the browser would find it late.
  preload(paper.src, { as: "image", fetchPriority: "high" });

  return (
    <main>
      <Hero
        projectCount={projects.length}
        enclosed={<StampFan projects={latest} />}
      />

      <section id="projects" aria-label="Latest projects">
        <Enclosures projects={latest} />
        <div className="bg-mist gutter relative flex flex-wrap items-end justify-between gap-8 py-[clamp(5rem,11vw,11rem)]">
          <h2 className="title max-w-[12ch] text-[clamp(3rem,9vw,10rem)]">
            There are {projects.length - latest.length} more in the album
          </h2>
          <Link
            href="/projects"
            className="bg-ink text-paper hover:bg-vermilion pill text-lg"
          >
            See all projects
          </Link>
        </div>
      </section>

      <section
        id="experience"
        className="bg-sky gutter relative py-[clamp(5rem,9vw,9rem)]"
      >
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6 md:mb-20">
          <h2 className="title text-[clamp(3rem,9vw,10rem)]">
            Previous addresses
          </h2>
          <Link
            href="/experience"
            className="tap wipe text-lg font-semibold md:mb-3"
          >
            Read the full history
          </Link>
        </div>
        <AddressList entries={experience} />
      </section>

      <section
        id="booking"
        className="bg-blush gutter relative overflow-x-clip py-[clamp(5rem,9vw,9rem)]"
      >
        <div className="mb-12 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 md:mb-20">
          <h2 className="title text-[clamp(3rem,9vw,10rem)]">Write back</h2>
          <p className="max-w-[34ch] text-lg leading-snug font-medium md:mb-3 md:text-xl">
            Tear the stub, pick a 15-minute slot, and tell me what you&apos;re
            building.
          </p>
        </div>
        <BookingLazy />
      </section>
    </main>
  );
}
