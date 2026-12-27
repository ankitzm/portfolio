import Link from "next/link";

import type { Project } from "@/content";
import { Stamp } from "./stamp";

/** The latest stamps, spread out on the desk. Sized by the room it is given. */
export function StampFan({ projects }: { projects: Project[] }) {
  return (
    <Link
      href="/#projects"
      aria-label="See my latest projects"
      className="stamp-fan"
    >
      {projects.map((project) => (
        <span key={project.name}>
          <Stamp image={project.image} sizes="46vw" />
        </span>
      ))}
    </Link>
  );
}
