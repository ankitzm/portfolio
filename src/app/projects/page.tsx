import type { Metadata } from "next";

import Link from "next/link";

import { ProjectLinks } from "@/components/project-links";
import { Reveal } from "@/components/reveal";
import { Stamp } from "@/components/stamp";
import { getProjects } from "@/lib/data";

export async function generateMetadata(): Promise<Metadata> {
  const projects = await getProjects();
  return {
    title: "Projects — Ankit Singh",
    description: `${projects.length} shipped projects across web3, AI and developer tools, collected as a stamp album.`,
  };
}

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <main className="gutter pt-[clamp(3rem,7vw,7rem)] pb-[clamp(6rem,11vw,11rem)]">
      <h1 className="title text-[clamp(4rem,15vw,17rem)]">Stamp album</h1>
      <p className="mt-6 mb-14 max-w-[36ch] text-lg leading-snug font-medium md:mb-24 md:text-2xl">
        Every project I&apos;ve shipped, {projects.length} so far. Each one gets
        a stamp.
      </p>
      <ul className="grid gap-x-[clamp(1.5rem,2.6vw,3rem)] gap-y-16 sm:grid-cols-2 md:gap-y-24 xl:grid-cols-3">
        {projects.map((project, i) => (
          <li key={project.name}>
            <Reveal delay={(i % 3) * 0.07}>
              <article>
                <div className="ease-paper transition-transform duration-500 hover:-translate-y-1.5 hover:-rotate-1">
                  <Stamp
                    image={project.image}
                    sizes="(min-width: 1280px) 31vw, (min-width: 640px) 46vw, 92vw"
                    eager={i < 3}
                  />
                </div>
                <h2 className="title mt-7 text-[clamp(2.1rem,3vw,3.25rem)]">
                  {project.name}
                </h2>
                <p className="mt-3 text-xl leading-tight font-semibold text-balance">
                  {project.title}
                </p>
                <p className="text-ink-soft mt-3 leading-relaxed text-pretty">
                  {project.description}
                </p>
                <p className="mt-3 text-sm leading-relaxed font-medium">
                  {project.tags.join(", ")}
                </p>
                <div className="mt-5">
                  <ProjectLinks project={project} />
                </div>
              </article>
            </Reveal>
          </li>
        ))}
        {/* Fills the row the last two stamps leave open. */}
        <li className="sm:max-xl:hidden">
          <Reveal>
            <Link href="/#booking" className="stamp-shadow group block">
              <span className="perf bg-paper group-hover:text-vermilion flex aspect-[1200/906] flex-col justify-between p-[9%] transition-colors">
                <span className="title text-[clamp(2.5rem,4.2vw,4.75rem)]">
                  Yours could be next
                </span>
                <span className="text-lg font-semibold">Book a call</span>
              </span>
            </Link>
          </Reveal>
        </li>
      </ul>
    </main>
  );
}
