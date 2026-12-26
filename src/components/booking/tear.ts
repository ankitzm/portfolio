/** Draws the ticket coming apart, frame by frame, straight to the DOM. */

import { LEFT, pull, RIGHT, smooth } from "./flight";
import { drawShot, type Point } from "./web";

/*
 * Lengths here are px on a laptop. The page is sized in rem and grows with
 * the screen, so they are scaled by `unit` on their way to it.
 */

/** Room around the ticket for the webs to be drawn in. */
const MARGIN = 260;
export const PERSPECTIVE = 1300;

/** Measured once per tear, in units: everything the webs need to aim. */
type Field = {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  left: number;
  sheet: { w: number; h: number };
  stub: { x: number; y: number; w: number; h: number };
  ink: string;
  silk: string;
};

export function createTear(root: HTMLElement, surface: HTMLCanvasElement) {
  const part = (name: string, within = root) =>
    within.querySelector<HTMLElement>(`[data-${name}]`)!;
  const sheet = part("sheet");
  const stub = part("stub");
  const shadow = part("shadow");
  // Bottom band first: document order runs up the chain.
  const chain = [...root.querySelectorAll<HTMLElement>("[data-band]")].map(
    (band, k, { length }) => ({
      band,
      middle: 1 - (k + 0.5) / length,
      whole: part("whole", band),
      ripped: part("ripped", band),
      shade: part("shade", band),
    }),
  );

  let unit = 1;
  /** The stub is under the sheet, not beside it. */
  let below = false;
  let field: Field | undefined;

  /** Call before drawing: the window may have changed since last time. */
  const scale = () => {
    const { fontSize } = getComputedStyle(document.documentElement);
    unit = parseFloat(fontSize) / 16;
    below = stub.offsetWidth > stub.offsetHeight;
  };

  /** Size the canvas to the window's width and note where things lie. */
  const measure = () => {
    scale();
    const ctx = surface.getContext("2d");
    if (!ctx) return;
    const box = root.getBoundingClientRect();
    const size = (half: HTMLElement) => ({
      w: half.offsetWidth / unit,
      h: half.offsetHeight / unit,
    });
    const tab = size(stub);
    const width = document.documentElement.clientWidth / unit;
    const height = box.height / unit + MARGIN * 2;
    // Sharp, but never more than 16 million pixels to redraw each frame.
    const density = Math.min(
      2,
      devicePixelRatio,
      Math.sqrt(16e6 / (width * height * unit * unit)),
    );
    surface.width = width * unit * density;
    surface.height = height * unit * density;
    surface.style.cssText = `left:${-box.left}px;top:${-MARGIN * unit}px;width:${width * unit}px;height:${height * unit}px`;
    ctx.scale(density * unit, density * unit);
    const colours = getComputedStyle(document.documentElement);
    field = {
      ctx,
      width,
      height,
      left: box.left / unit,
      sheet: size(sheet),
      stub: {
        ...tab,
        x: box.width / unit - tab.w,
        y: box.height / unit - tab.h,
      },
      ink: colours.getPropertyValue("--color-ink"),
      silk: colours.getPropertyValue("--color-paper"),
    };
  };

  /** The freed bands curl, each carrying the ones above it. */
  const curl = (s: number, spring: number) => {
    let bend = 0;
    for (const { band, middle, whole, ripped, shade } of chain) {
      const free = smooth((s - middle) / 0.3 + 0.12);
      const hinge = 6.4 * free * spring;
      bend += hinge;
      band.style.transform = `rotateX(${-hinge}deg) rotateZ(${0.5 * free * spring}deg)`;
      const open = s > middle;
      whole.style.visibility = open ? "hidden" : "visible";
      ripped.style.visibility = open ? "visible" : "hidden";
      shade.style.opacity = `${0.62 * (1 - Math.cos((Math.min(bend, 90) * Math.PI) / 180))}`;
    }
  };

  /** One frame: `s` of the seam is open, `t` seconds since it let go. */
  const draw = (s: number, t: number) => {
    // Let go, the paper springs back to flat.
    const spring = Math.exp(-6 * t) * Math.cos(15 * t);
    curl(s, spring);

    const l = pull(t, LEFT);
    const r = pull(t, RIGHT);
    const loose = smooth(t / 0.3);
    // How far each half has to go to be off the screen.
    const outLeft = field ? field.left + field.sheet.w + MARGIN : 0;
    const outRight = field
      ? field.width - field.left - field.stub.x + MARGIN
      : 0;

    // The halves part across the seam, whichever way it runs.
    const across = (n: number) => (below ? [0, n] : [n, 0]);
    const [sheetX, sheetY] = across(-5 * s);
    const [stubX, stubY] = across(9 * s);
    const [shadeX, shadeY] = below ? [6 * s, 14 * s] : [26 * s, 18 * s];

    // The sheet is held down by the other hand, and strains.
    const strain = Math.sin(s * 31) * 0.12 * s * (1 - s) * 4;
    const sheetMove = (k: number) =>
      `perspective(${PERSPECTIVE * k}px) translate3d(${(sheetX - 6 * loose + l.knock - 12 * l.lean - outLeft * l.gone) * k}px, ${(sheetY + 5 * loose - 10 * l.lean - 70 * l.gone) * k}px, ${40 * l.lean * k}px) rotateY(${-7 * l.lean - 38 * l.gone}deg) rotateZ(${-0.5 * s + strain - 0.8 * loose + 1.5 * l.lean + 13 * l.gone + l.knock * 0.06}deg)`;
    const stubMove = (k: number) =>
      `translate3d(${(stubX + 10 * loose - r.knock + 14 * r.lean + outRight * r.gone) * k}px, ${(stubY + 16 * loose - 14 * r.lean - 90 * r.gone) * k}px, ${60 * r.lean * k}px) rotateY(${12 * r.lean + 42 * r.gone}deg) rotateZ(${1.2 * s + 5 * loose - 7 * r.lean - 20 * r.gone - r.knock * 0.15}deg)`;
    sheet.style.transform = sheetMove(unit);
    stub.style.transform = stubMove(unit);
    shadow.style.opacity = `${0.25 + 0.75 * smooth(s * 1.4) * (1 - 0.6 * loose)}`;
    shadow.style.transform = `translate(${(shadeX + 6 * loose + outRight * r.gone) * unit}px, ${(shadeY + 14 * loose) * unit}px) scale${below ? "X" : "Y"}(${1 - 0.35 * s * Math.max(0, spring)})`;

    if (!t || !field) return;
    const {
      ctx,
      width,
      height,
      left,
      sheet: page,
      stub: tab,
      ink,
      silk,
    } = field;
    ctx.clearRect(0, 0, width, height);

    // Paper to canvas, through the very transforms just set, so the silk
    // stays stuck however the paper turns.
    const sheetIs = new DOMMatrix(sheetMove(1));
    const onSheet = (x: number, y: number): Point => {
      const p = sheetIs.transformPoint({
        x: x - page.w / 2,
        y: y - page.h / 2,
      });
      return {
        x: left + page.w / 2 + p.x / p.w,
        y: MARGIN + page.h / 2 + p.y / p.w,
      };
    };
    const stubIs = new DOMMatrix(stubMove(1));
    const onStub = (x: number, y: number): Point => {
      const p = stubIs.transformPoint({ x: x - tab.w / 2, y: y - tab.h / 2 });
      // The stub's parent holds the perspective, centred at 50% 50%.
      const near = PERSPECTIVE / (PERSPECTIVE - p.z);
      return {
        x: left + tab.x + tab.w / 2 + p.x * near,
        y: MARGIN + tab.y + tab.h / 2 + p.y * near,
      };
    };

    const radius = Math.min(150, page.w * 0.34);
    drawShot(
      ctx,
      {
        ...l,
        from: { x: -30 - 900 * l.gone, y: MARGIN - 120 },
        // Blank paper: beside the headline, or under it on a phone.
        hit:
          page.w > 500
            ? { x: page.w * 0.78, y: page.h * 0.36 }
            : { x: page.w * 0.5, y: page.h * 0.64 },
        place: onSheet,
        radius,
        time: t,
      },
      ink,
      silk,
    );
    drawShot(
      ctx,
      {
        ...r,
        from: { x: width + 30 + 900 * r.gone, y: MARGIN + tab.y - 60 },
        hit: { x: tab.w * 0.52, y: tab.h * 0.46 },
        place: onStub,
        radius: Math.min(radius, Math.min(tab.w, tab.h) * 0.62),
        time: t + 1,
      },
      ink,
      silk,
    );
  };

  return { scale, measure, draw };
}
