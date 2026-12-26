/** Everything the site says about the work. Edit the JSON beside this file. */

import experienceJson from "./experience.json";
import postsJson from "./posts.json";
import projectsJson from "./projects.json";

/** Entry in `projects.json`. */
export type Project = {
  name: string;
  title: string;
  description: string;
  /** Its stamp: a key in components/projects/designs.ts. */
  image: string;
  /** `website` is an empty string for projects that were never deployed. */
  links: { github: string; website: string };
  tags: string[];
};

/** Entry in `experience.json`. */
export type Experience = {
  /** Empty on the freelance entry, where `role` carries the name. */
  company: string;
  role: string;
  date: string;
  /** Bullets; may contain `[label](href)` markdown links. */
  description: string[];
  skills: string[];
};

/** Entry in `posts.json`. */
export type Post = {
  title: string;
  /** Display date, e.g. "12 MAR '26". */
  date: string;
  /** External article URL (Medium etc.). */
  url: string;
  minutes: number;
};

/** All newest first. */
export const projects: Project[] = projectsJson;
export const experience: Experience[] = experienceJson;
export const posts: Post[] = postsJson;
