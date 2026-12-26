import Image from "next/image";

import type { Design } from "./designs";

/**
 * A stamp's line art. Until it has loaded, a few blurred pixels of it stand
 * in; `next dev` has none, only a build does.
 */
export function Engraving({
  design: { art, white },
  sizes,
  first = false,
  className,
}: {
  design: Design;
  sizes: string;
  /** On screen from the start, so ahead of other images. */
  first?: boolean;
  className: string;
}) {
  const blur = art.blurDataURL;
  return (
    <Image
      src={art}
      alt=""
      sizes={sizes}
      loading={first ? "eager" : "lazy"}
      fetchPriority={first ? "high" : undefined}
      placeholder={
        blur?.startsWith("data:image/")
          ? (blur as `data:image/${string}`)
          : "empty"
      }
      style={{ objectFit: "contain" }}
      className={`${className} ${white ? "brightness-0 invert" : ""}`}
    />
  );
}
