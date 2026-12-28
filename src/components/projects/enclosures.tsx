import type { Project } from "@/content";
import { stampDesign } from "./designs";
import { Engraving } from "./engraving";
import { ProjectLinks } from "./project-links";

/**
 * The latest projects as stamps the size of the screen. Each sticks under
 * the bar and the next is laid on top of it.
 */
export function Enclosures({ projects }: { projects: Project[] }) {
  return (
    // The gaps are dwell: a stamp holds the screen for a while before the next
    // starts to cover it. They are the list's, not margins on the stamps: a
    // margin has to fit in the list too, and would push the stack up before
    // the last one lands. The empty item at the end holds that one as well.
    <ul className="flex flex-col gap-[30svh] [@media(min-height:34rem)]:after:content-['']">
      {projects.map((project) => {
        const design = stampDesign(project.image);
        return (
          <li
            key={project.name}
            className="perf-lg perf-over top-(--bar) h-[calc(100svh-var(--bar))] min-h-120 shrink-0 [@media(min-height:34rem)]:sticky"
          >
            <article className="perf bg-paper h-full p-4 md:p-[clamp(1.25rem,2vw,2.25rem)]">
              <div
                className={`${design.tone} grid h-full grid-rows-[auto_minmax(0,1fr)_auto] gap-x-6 p-5 md:p-[clamp(1.5rem,3vw,3.5rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[1fr_auto]`}
              >
                <h3 className="title text-[clamp(3rem,min(13vw,14svh),7rem)] lg:text-[clamp(3rem,min(7.4vw,14svh),8.5rem)]">
                  {project.name}
                </h3>
                <div className="relative min-h-0 lg:row-span-2">
                  <Engraving
                    design={design}
                    sizes="(min-width: 1024px) 58vw, 92vw"
                    className="absolute inset-0 size-full scale-110"
                  />
                </div>
                <div className="lg:col-start-1 lg:row-start-2">
                  <p className="max-w-[24ch] text-xl leading-tight font-semibold text-balance md:text-3xl">
                    {project.title}
                  </p>
                  <p className="mt-5 hidden max-w-[52ch] leading-relaxed md:block [@media(max-height:44rem)]:hidden">
                    {project.description}
                  </p>
                  <div className="mt-6 md:mt-8">
                    <ProjectLinks project={project} />
                  </div>
                </div>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
