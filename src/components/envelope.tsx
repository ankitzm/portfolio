import { bottomShape, flapShape, leftShape, rightShape } from "@/lib/paper";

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

export function FlapOutside() {
  return <Cut shape={flapShape} className="envelope-paper envelope-flap" />;
}

/** The flap's other side: bare paper at the rim, liner glued inside it. */
export function FlapInside() {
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
