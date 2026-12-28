import type { ComponentProps } from "react";

/** A link that leaves the site, in its own tab. */
export function ExternalLink(props: ComponentProps<"a">) {
  return <a target="_blank" rel="noreferrer" {...props} />;
}
