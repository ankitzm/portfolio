import * as m from "motion/react-m";

import { bottomShape, flapShape, leftShape, rightShape } from "@/lib/paper";
import { FLAP } from "./pose";
import type { useMail } from "./use-mail";

/** Paper cut to a shape. The filter that lights its edge sits on a parent,
 *  because a clip also clips its own element's shadow. */
function Cut({
  shape,
  className,
  edge = "fold-edge",
}: {
  shape: string;
  className: string;
  edge?: string;
}) {
  return (
    <div className={`${edge} absolute inset-0`}>
      <div className={`${className} size-full`} style={{ clipPath: shape }} />
    </div>
  );
}

/** Three folds glued into a pocket: both sides, then the bottom over them. */
export function Pocket() {
  return (
    <div className="absolute inset-0 overflow-clip rounded-lg">
      <Cut shape={leftShape} className="envelope-paper envelope-left" />
      <Cut shape={rightShape} className="envelope-paper envelope-right" />
      <Cut shape={bottomShape} className="envelope-paper envelope-bottom" />
    </div>
  );
}

function FlapOutside() {
  return <Cut shape={flapShape} className="envelope-paper envelope-flap" />;
}

/** The flap's other side: bare paper at the rim, liner glued inside it. */
function FlapInside() {
  return (
    <>
      <Cut
        shape={flapShape}
        className="envelope-paper envelope-rim"
        edge="fold-edge-up"
      />
      <div
        className="envelope-liner absolute inset-x-[4.5%] top-0 bottom-[7%]"
        style={{ clipPath: flapShape }}
      />
    </>
  );
}

/** Turns about the envelope's top edge: outside first, then its liner. */
export function Flap({ flap }: { flap: ReturnType<typeof useMail>["flap"] }) {
  return (
    <m.div
      data-flap
      style={{
        height: `${FLAP * 100}%`,
        rotateX: flap.turn,
        transformPerspective: "112.5rem",
      }}
      className="relative origin-top"
    >
      <m.div style={{ visibility: flap.outside }} className="absolute inset-0">
        <FlapOutside />
      </m.div>
      <m.div style={{ visibility: flap.inside }} className="absolute inset-0">
        <FlapInside />
      </m.div>
      <m.div
        style={{ opacity: flap.shade, clipPath: flapShape }}
        className="bg-ink absolute inset-0"
      />
    </m.div>
  );
}
