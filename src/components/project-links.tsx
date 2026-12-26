import type { Project } from "@/types";

export function ProjectLinks({ project }: { project: Project }) {
  const links = [
    ["Live site", project.links.website],
    ["Source code", project.links.github],
  ].filter(([, href]) => href);
  return (
    <p className="flex gap-7 font-semibold">
      {links.map(([label, href]) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noreferrer"
          className="tap wipe"
        >
          {label}
          <span className="sr-only"> for {project.name}</span>
        </a>
      ))}
    </p>
  );
}
