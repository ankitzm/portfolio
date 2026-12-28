import { Barcode } from "@/components/barcode";
import { tornLeft } from "@/lib/paper";

/** The stub is a chain of this many bands, each hinged on the one below. */
export const BANDS = 18;

const edges = Array.from({ length: BANDS }, (_, i) => ({
  fibres: tornLeft(i / BANDS, (i + 1) / BANDS, 0),
  print: tornLeft(i / BANDS, (i + 1) / BANDS, 5),
}));

function StubPrint() {
  return (
    <div className="ticket-print ticket-paper text-paper relative h-(--length) rounded-r-lg">
      {/* Below the sheet the whole stub lies on its side; turn this back. */}
      <div className="flex items-center justify-between gap-6 px-5 max-lg:absolute max-lg:top-1/2 max-lg:left-1/2 max-lg:h-(--stub) max-lg:w-(--length) max-lg:-translate-1/2 max-lg:-rotate-90 sm:px-8 lg:h-full lg:flex-col-reverse lg:items-stretch lg:p-9">
        <p className="text-xl leading-tight font-semibold tracking-tight text-balance lg:text-3xl">
          Tear here to book
        </p>
        <Barcode
          value="LETS-TALK"
          className="h-12 w-32 shrink-0 sm:w-48 lg:h-36 lg:w-full"
        />
      </div>
    </div>
  );
}

/** Band `i` counted from the top. Its child is the band above, so bending
 *  one hinge carries everything over it: that is what makes the curl. */
function Band({ i }: { i: number }) {
  const { fibres, print } = edges[i];
  const corner =
    i === 0 ? "rounded-tr-lg" : i === BANDS - 1 ? "rounded-br-lg" : "";
  return (
    <div
      data-band
      className="absolute inset-x-0 bottom-full h-(--band) origin-bottom transform-3d first:bottom-0"
    >
      {/* Whole: sits flat, edge still punched. Ripped: printed face, with the
          bare fibres it tore away from showing past it. */}
      <div
        data-face
        className="absolute inset-x-0 top-0 h-[calc(100%+2px)] backface-hidden"
      >
        <div
          data-whole
          className="ticket-holes absolute inset-0 overflow-hidden"
        >
          <Slice i={i} />
        </div>
        <div data-ripped className="invisible absolute inset-0">
          <div
            className={`bg-paper absolute inset-0 ${corner}`}
            style={{ clipPath: fibres }}
          />
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: print }}
          >
            <Slice i={i} />
          </div>
        </div>
        <div
          data-shade
          className={`bg-ink absolute inset-0 opacity-0 ${corner}`}
          style={{ clipPath: fibres }}
        />
      </div>
      <div
        data-face
        className="absolute inset-x-0 top-0 h-[calc(100%+2px)] rotate-y-180 backface-hidden"
      >
        {/* Mirrored twice, so the torn side stays the torn side. */}
        <div
          className="absolute inset-0 -scale-x-100 bg-[color-mix(in_oklab,var(--color-paper),var(--color-ink)_12%)]"
          style={{ clipPath: fibres }}
        />
      </div>
      {i > 0 && <Band i={i - 1} />}
    </div>
  );
}

function Slice({ i }: { i: number }) {
  return (
    <div
      className="absolute inset-x-0"
      style={{ top: `calc(var(--band) * ${-i})` }}
    >
      <StubPrint />
    </div>
  );
}

/** Built upright, seam on the left. Laid down, the seam is on top. */
export function Stub() {
  return (
    <div className="absolute top-1/2 left-1/2 h-(--length) w-(--stub) -translate-1/2 rotate-90 transform-3d lg:rotate-0">
      <Band i={BANDS - 1} />
    </div>
  );
}
