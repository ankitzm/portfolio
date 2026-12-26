import { stampDesign } from "./designs";
import { Engraving } from "./engraving";

/** A project's stamp: white die-cut margin, flat ink field, engraving. */
export function Stamp({
  image,
  sizes,
  first = false,
}: {
  image: string;
  sizes: string;
  first?: boolean;
}) {
  const design = stampDesign(image);
  return (
    <div className="stamp-shadow">
      <div className="perf bg-paper p-[4.5%]">
        <div className={design.tone}>
          <Engraving
            design={design}
            sizes={sizes}
            first={first}
            className="h-auto w-full"
          />
        </div>
      </div>
    </div>
  );
}
