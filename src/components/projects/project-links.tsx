import { ExternalLink } from "@/components/external-link";
import type { Project } from "@/content";

export function ProjectLinks({ project }: { project: Project }) {
  const links = [
    ["Live site", project.links.website],
    ["Source code", project.links.github],
  ].filter(([, href]) => href);
  return (
    <p className="flex gap-7 font-semibold">
      {links.map(([label, href]) => (
        <ExternalLink key={label} href={href} className="tap wipe">
          {label}
          <span className="sr-only"> for {project.name}</span>
        </ExternalLink>
      ))}
    </p>
  );
}
