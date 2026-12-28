/** How the ticket comes apart, as numbers over time. Nothing here draws. */

/** The rip, end to end. */
export const TEAR_S = 1.05;

/** The webs, in seconds after the stub comes free. One a beat behind. */
const FLIGHT_S = 0.17;
const YANK_S = 0.62;
export const LEFT = { fired: 0.1, yanked: 0.76 };
export const RIGHT = { fired: 0.24, yanked: 0.96 };
export const TOTAL_S = TEAR_S + RIGHT.yanked + YANK_S;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
export const smooth = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));

/** The rip: starts slowly, catches on the fibres, then runs. */
export const rip = (t: number) =>
  clamp(smooth(t) + 0.022 * Math.sin(t * 27) * (1 - t) * smooth(t * 4));

/** What one web does to the half it hits, `t` seconds after the tear. */
export function pull(t: number, { fired, yanked }: typeof LEFT) {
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
