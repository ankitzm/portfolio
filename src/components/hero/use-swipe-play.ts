import { useEffect, type RefObject } from "react";

/** Start to end, in seconds. Part of the way takes part of the time. */
const PLAY_S = 2.8;
const LEAST_S = 0.5;

/** Sets off and settles gently, at an even pace between. */
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2);
const pace = (t: number) => 0.6 * t + 0.4 * ease(t);

/**
 * On a touch screen one swipe plays the whole scene, to the open letter or
 * back to the closed envelope, by scrolling the page through it. The swipe
 * itself is kept from the browser, whose momentum would race past. Beyond the
 * scene's ends, scrolling is the browser's own.
 */
export function useSwipePlay(scene: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = scene.current!;
    if (
      !matchMedia(
        "(pointer: coarse) and (prefers-reduced-motion: no-preference)",
      ).matches
    )
      return;

    let frame = 0;
    let target: number | undefined;
    let from: Touch | undefined;

    const stop = () => {
      cancelAnimationFrame(frame);
      target = undefined;
    };
    const play = (to: number, length: number) => {
      if (target === to) return;
      stop();
      target = to;
      const start = scrollY;
      const share = Math.abs(to - start) / length;
      const lasts = 1000 * Math.max(LEAST_S, PLAY_S * share);
      let began: number | undefined;
      const tick = (now: number) => {
        began ??= now;
        const t = Math.min(1, (now - began) / lasts);
        const top = start + (to - start) * pace(t);
        window.scrollTo({ top, behavior: "instant" });
        if (t < 1) frame = requestAnimationFrame(tick);
        else stop();
      };
      frame = requestAnimationFrame(tick);
    };

    const end = () => el.offsetTop + el.offsetHeight - innerHeight;
    /** Momentum from further down can run out halfway: finish the job. */
    const settle = () => {
      const last = end();
      if (target !== undefined || scrollY <= 1 || scrollY >= last - 1) return;
      play(scrollY > last / 2 ? last : 0, last);
    };

    const down = (e: TouchEvent) => {
      from = e.touches.length === 1 ? e.touches[0] : undefined;
    };
    const move = (e: TouchEvent) => {
      if (!from || e.touches.length > 1 || !e.cancelable) return;
      const up = from.clientY - e.touches[0].clientY;
      const across = Math.abs(from.clientX - e.touches[0].clientX);
      if (!up || across > Math.abs(up)) return;
      const last = end();
      // A pixel to spare: phones report fractions of one.
      const inside = up > 0 ? scrollY < last - 1 : scrollY > 1;
      if (!inside || scrollY > last + 1) return;
      e.preventDefault();
      play(up > 0 ? last : 0, last);
    };

    el.addEventListener("touchstart", down, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    // A link that was tapped goes where it goes.
    addEventListener("click", stop);
    addEventListener("scrollend", settle);
    return () => {
      stop();
      el.removeEventListener("touchstart", down);
      el.removeEventListener("touchmove", move);
      removeEventListener("click", stop);
      removeEventListener("scrollend", settle);
    };
  }, [scene]);
}
