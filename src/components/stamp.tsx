import Image from "next/image";

import { stampDesign } from "@/lib/stamps";

/** A project's stamp: white die-cut margin, flat ink field, engraving. */
export function Stamp({
  image,
  sizes,
  eager = false,
}: {
  image: string;
  sizes: string;
  eager?: boolean;
}) {
  const { art, tone, white } = stampDesign(image);
  return (
    <div className="stamp-shadow">
      <div className="perf bg-paper p-[4.5%]">
        <div className={tone}>
          <Image
            src={art}
            alt=""
            sizes={sizes}
            loading={eager ? "eager" : "lazy"}
            className={`h-auto w-full ${white ? "brightness-0 invert" : ""}`}
          />
        </div>
      </div>
    </div>
  );
}
