"use client";

import { animate, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, type CSSProperties } from "react";

import { Barcode } from "@/components/barcode";
import { tornBottom, tornLeft, tornRight } from "@/lib/paper";
import { drawShot, type Point } from "@/lib/web";

/** The stub is a chain of this many bands, each hinged on the one below. */
const BANDS = 18;
const TEAR_S = 1.05;

/** The webs, in seconds after the stub comes free. One a beat behind. */
const FLIGHT_S = 0.17;
const YANK_S = 0.62;
const LEFT = { fired: 0.1, yanked: 0.76 };
const RIGHT = { fired: 0.24, yanked: 0.96 };
const END_S = RIGHT.yanked + YANK_S;

/*
 * Lengths here are px on a laptop. The page is sized in rem and grows with
 * the screen, so they are scaled by `unit` on their way to it.
 */

/** Room around the ticket for the webs to be drawn in. */
const MARGIN = 260;
const PERSPECTIVE = 1300;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
/** What one web does to the half it hits, `t` seconds after the tear. */
function pull(t: number, { fired, yanked }: typeof LEFT) {
  const landed = t - fired - FLIGHT_S;
  const e = clamp((t - yanked) / YANK_S);
  return {
    reach: clamp((t - fired) / FLIGHT_S),
    // Overshoots, then settles: silk is elastic.
    splat: landed > 0 ? 1 - Math.exp(-16 * landed) * Math.cos(24 * landed) : 0,
    slack: landed > 0 ? Math.exp(-13 * landed) : 1,
    // Knocked back by the hit, then drawn toward the web as it tightens.
    knock: landed > 0 ? 13 * Math.exp(-9 * landed) * Math.sin(20 * landed) : 0,
    lean: smooth((t - yanked + 0.2) / 0.2),
    gone: 0.12 * e + 0.88 * e ** 3,
  };
}

const smooth = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));

/** The rip: starts slowly, catches on the fibres, then runs. */
const rip = (t: number) =>
  clamp(smooth(t) + 0.022 * Math.sin(t * 27) * (1 - t) * smooth(t * 4));

const bands = Array.from({ length: BANDS }, (_, i) => ({
  middle: (i + 0.5) / BANDS,
  fibres: tornLeft(i / BANDS, (i + 1) / BANDS, 0),
  print: tornLeft(i / BANDS, (i + 1) / BANDS, 5),
}));

const details = [
  ["Length", "15 min"],
  ["Where", "Video call"],
  ["Fare", "Free"],
] as const;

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
  const { fibres, print } = bands[i];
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

/**
 * A call as a paper ticket, its stub on the right, or along the bottom where
 * there is no room beside. Pressing it rips the stub off, end to end,
 * the freed part curling toward you while the rest still holds. Then a web
 * shoots in from each edge of the screen, sticks, tightens, and yanks its
 * half away. One clock drives it all; frames are written straight to the DOM.
 */
export function Ticket({
  onTorn,
  onGone,
}: {
  /** The first half is on its way: what's under the ticket may show. */
  onTorn: () => void;
  /** Both halves have left. */
  onGone: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const clock = useRef<{ stop: () => void }>(undefined);
  const torn = useRef(false);
  const unit = useRef(1);
  const ripped = useRef(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const field = useRef<Field>(undefined);

  useEffect(() => () => clock.current?.stop(), []);

  /** Draw one frame: `s` of the seam is open, `t` seconds since it let go. */
  const draw = (s: number, t: number) => {
    const el = root.current;
    if (!el) return;
    ripped.current = s;
    const u = unit.current;
    const stub = el.querySelector<HTMLElement>("[data-stub]")!;
    const sheet = el.querySelector<HTMLElement>("[data-sheet]")!;
    const shadow = el.querySelector<HTMLElement>("[data-shadow]")!;
    // Bottom band first: document order runs up the chain.
    const chain = el.querySelectorAll<HTMLElement>("[data-band]");

    // Let go, the paper springs back to flat.
    const spring = Math.exp(-6 * t) * Math.cos(15 * t);
    let bend = 0;
    chain.forEach((band, k) => {
      const { middle } = bands[BANDS - 1 - k];
      const free = smooth((s - middle) / 0.3 + 0.12);
      const hinge = 6.4 * free * spring;
      bend += hinge;
      band.style.transform = `rotateX(${-hinge}deg) rotateZ(${0.5 * free * spring}deg)`;
      const open = s > middle;
      const [whole, bare, shade] = ["whole", "ripped", "shade"].map((name) =>
        band.querySelector<HTMLElement>(`[data-${name}]`)!,
      );
      whole.style.visibility = open ? "hidden" : "visible";
      bare.style.visibility = open ? "visible" : "hidden";
      shade.style.opacity = `${0.62 * (1 - Math.cos((Math.min(bend, 90) * Math.PI) / 180))}`;
    });

    const {
      width,
      left,
      sheet: page,
      stub: tab,
    } = field.current ?? {
      width: 0,
      left: 0,
      sheet: { w: 0, h: 0 },
      stub: { x: 0, y: 0, w: 0, h: 0 },
    };
    // The halves part across the seam, whichever way it runs.
    const below = stub.offsetWidth > stub.offsetHeight;
    const part = (n: number) => (below ? [0, n] : [n, 0]);
    const [sheetX, sheetY] = part(-5 * s);
    const [stubX, stubY] = part(9 * s);
    const [shadeX, shadeY] = below ? [6 * s, 14 * s] : [26 * s, 18 * s];
    const l = pull(t, LEFT);
    const r = pull(t, RIGHT);
    const loose = smooth(t / 0.3);

    // The sheet is held down by the other hand, and strains.
    const strain = Math.sin(s * 31) * 0.12 * s * (1 - s) * 4;
    const sheetMove = (k: number) =>
      `perspective(${PERSPECTIVE * k}px) translate3d(${(sheetX - 6 * loose + l.knock - 12 * l.lean - (left + page.w + 260) * l.gone) * k}px, ${(sheetY + 5 * loose - 10 * l.lean - 70 * l.gone) * k}px, ${40 * l.lean * k}px) rotateY(${-7 * l.lean - 38 * l.gone}deg) rotateZ(${-0.5 * s + strain - 0.8 * loose + 1.5 * l.lean + 13 * l.gone + l.knock * 0.06}deg)`;
    sheet.style.transform = sheetMove(u);

    const away = width - left - tab.x + 260;
    const stubMove = (k: number) =>
      `translate3d(${(stubX + 10 * loose - r.knock + 14 * r.lean + away * r.gone) * k}px, ${(stubY + 16 * loose - 14 * r.lean - 90 * r.gone) * k}px, ${60 * r.lean * k}px) rotateY(${12 * r.lean + 42 * r.gone}deg) rotateZ(${1.2 * s + 5 * loose - 7 * r.lean - 20 * r.gone - r.knock * 0.15}deg)`;
    stub.style.transform = stubMove(u);
    shadow.style.opacity = `${0.25 + 0.75 * smooth(s * 1.4) * (1 - 0.6 * loose)}`;
    shadow.style.transform = `translate(${(shadeX + 6 * loose + away * r.gone) * u}px, ${(shadeY + 14 * loose) * u}px) scale${below ? "X" : "Y"}(${1 - 0.35 * s * Math.max(0, spring)})`;

    if (!t || !field.current) return;
    const { ctx, height, ink, silk } = field.current;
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

  const scale = () => {
    const root = getComputedStyle(document.documentElement);
    unit.current = parseFloat(root.fontSize) / 16;
  };

  /** Size the canvas to the window's width and note where things lie. */
  const measure = () => {
    const el = root.current;
    const ctx = canvas.current?.getContext("2d");
    if (!el || !ctx) return;
    const u = unit.current;
    const box = el.getBoundingClientRect();
    const [sheet, stub] = ["sheet", "stub"].map((name) => {
      const half = el.querySelector<HTMLElement>(`[data-${name}]`)!;
      return { w: half.offsetWidth / u, h: half.offsetHeight / u };
    });
    const width = document.documentElement.clientWidth / u;
    const height = box.height / u + MARGIN * 2;
    // Sharp, but never more than 16 million pixels to redraw each frame.
    const density = Math.min(
      2,
      devicePixelRatio,
      Math.sqrt(16e6 / (width * height * u * u)),
    );
    const { canvas: surface } = ctx;
    surface.width = width * u * density;
    surface.height = height * u * density;
    surface.style.cssText = `left:${-box.left}px;top:${-MARGIN * u}px;width:${width * u}px;height:${height * u}px`;
    ctx.scale(density * u, density * u);
    const colours = getComputedStyle(document.documentElement);
    field.current = {
      ctx,
      width,
      height,
      left: box.left / u,
      sheet,
      stub: { ...stub, x: box.width / u - stub.w, y: box.height / u - stub.h },
      ink: colours.getPropertyValue("--color-ink"),
      silk: colours.getPropertyValue("--color-paper"),
    };
  };

  // A mouse over the ticket lifts the corner; leaving lets it fall back.
  const peek = (to: number) => {
    if (torn.current || reduced) return;
    scale();
    clock.current?.stop();
    clock.current = animate(ripped.current, to, {
      duration: 0.45,
      ease: "easeOut",
      onUpdate: (s) => draw(s, 0),
    });
  };

  const tear = () => {
    if (torn.current) return;
    torn.current = true;
    clock.current?.stop();
    if (reduced) {
      onTorn();
      onGone();
      return;
    }
    scale();
    measure();
    const from = ripped.current;
    let shown = false;
    clock.current = animate(0, TEAR_S + END_S, {
      duration: TEAR_S + END_S,
      ease: "linear",
      onUpdate: (now) => {
        const t = Math.max(0, now - TEAR_S);
        if (t > LEFT.yanked && !shown) {
          shown = true;
          onTorn();
        }
        draw(Math.max(from, rip(now / TEAR_S)), t);
      },
      onComplete: onGone,
    });
  };

  return (
    <motion.div
      ref={root}
      onClick={tear}
      onPointerEnter={(e) => e.pointerType === "mouse" && peek(0.16)}
      onPointerLeave={() => peek(0)}
      style={{ "--bands": BANDS } as CSSProperties}
      className="ticket-seam absolute inset-0 z-10 flex cursor-pointer flex-col lg:flex-row"
    >
      <div data-sheet className="stamp-shadow min-h-0 min-w-0 flex-1">
        <div
          className="ticket-paper ticket-sheet flex h-[calc(100%+0.5rem)] flex-col rounded-t-lg p-5 pb-8 sm:p-8 sm:pb-11 lg:-mr-2 lg:h-full lg:rounded-l-lg lg:rounded-tr-none lg:p-12 lg:pr-16"
          style={
            {
              "--torn-bottom": tornBottom,
              "--torn-right": tornRight,
            } as CSSProperties
          }
        >
          <p className="text-ink-soft font-medium lg:text-lg">
            Discovery call, first class
          </p>
          <p className="title mt-4 text-[clamp(2rem,10.5vw,3rem)] lg:text-7xl">
            Let&apos;s build something great
          </p>
          <div className="flex flex-1 items-center gap-3 font-semibold lg:gap-5 lg:text-xl">
            Ankit
            <span className="border-ink/50 relative h-0 flex-1 border-t-2 border-dotted">
              <motion.span
                initial={{ x: "-44%" }}
                whileInView={{ x: "0%" }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 1.8, ease: [0.3, 0, 0.1, 1] }}
                className="absolute inset-x-0 -top-3.5"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="bg-paper mx-auto box-content size-6 px-2"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M22 2 2 9.6l6.4 2.7L18 6l-7.3 8.1.3 6.4 3.3-4.3 4.4 2.3z" />
                </svg>
              </motion.span>
            </span>
            You
          </div>
          <dl className="border-ink/50 grid gap-x-4 gap-y-2 border-t-2 border-dotted pt-5 lg:grid-cols-3">
            {details.map(([label, value]) => (
              <div key={label} className="flex justify-between lg:block">
                <dt className="text-ink-soft text-sm lg:text-base">{label}</dt>
                <dd className="font-semibold lg:text-xl">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div
        style={{ perspective: `${PERSPECTIVE / 16}rem` }}
        className="relative h-(--stub) shrink-0 lg:h-auto lg:w-(--stub)"
      >
        <div
          data-shadow
          className="bg-ink/35 absolute inset-1 opacity-25 blur-xl"
        />
        <div
          aria-hidden="true"
          data-stub
          className="absolute inset-0 transform-3d"
        >
          {/* Built upright, seam on the left. Laid down, the seam is on top. */}
          <div className="absolute top-1/2 left-1/2 h-(--length) w-(--stub) -translate-1/2 rotate-90 transform-3d lg:rotate-0">
            <Band i={BANDS - 1} />
          </div>
        </div>
        {/* No onClick: clicks and Enter bubble to the ticket's handler. */}
        <button
          type="button"
          className="absolute inset-0 cursor-pointer rounded-b-lg lg:rounded-l-none lg:rounded-r-lg"
        >
          <span className="sr-only">Tear here to book</span>
        </button>
      </div>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute z-10 max-w-none"
      />
    </motion.div>
  );
}
