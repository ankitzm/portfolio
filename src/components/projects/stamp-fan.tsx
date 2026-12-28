import type { Project } from "@/content";
import { Stamp } from "./stamp";

/**
 * The latest stamps, spread out on the desk. Sized by the room it is given.
 * Only a picture: the projects themselves follow further down.
 */
export function StampFan({ projects }: { projects: Project[] }) {
  return (
    <div aria-hidden="true" className="stamp-fan">
      {projects.map((project) => (
        <div key={project.name}>
          <Stamp image={project.image} sizes="46vw" />
        </div>
      ))}
    </div>
  );
}
