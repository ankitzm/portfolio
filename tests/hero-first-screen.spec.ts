import { expect, test } from "@playwright/test";

/**
 * The desktop hero is a fixed-height envelope: headline, portrait stamp and
 * the "Book a call" CTA must all land inside the first screen. Nothing in
 * the type scale is height-aware by default, so a viewport shorter than the
 * card silently pushes the CTA and tagline below the fold. These viewports
 * cover the common laptop heights plus the ultrawide, where the card stops
 * growing and starts centring.
 */
const DESKTOP = [
  { width: 1024, height: 640 },
  { width: 1280, height: 720 },
  { width: 1366, height: 768 },
  { width: 1440, height: 900 },
  { width: 1536, height: 864 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
  { width: 3440, height: 1440 },
  { width: 3840, height: 2160 },
];

for (const vp of DESKTOP) {
  test(`hero fits the first screen at ${vp.width}x${vp.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(vp);
    await page.goto("/");
    // The stamp lands on a JS spring, invisible to getAnimations(): wait
    // until it has started (it is unseen before) and its box holds still.
    await page.waitForFunction(() => {
      const w = window as unknown as { last?: string; still?: number };
      const stamp = document.querySelector("[data-hero-stamp]")!;
      if (getComputedStyle(stamp).opacity !== "1") return false;
      const r = stamp.getBoundingClientRect();
      const now = `${r.top} ${r.width}`;
      w.still = now === w.last ? (w.still ?? 0) + 1 : 0;
      w.last = now;
      return w.still > 15;
    });

    const m = await page.evaluate(() => {
      const box = (el: Element | null | undefined) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { top: r.top, bottom: r.bottom };
      };
      const cta = [...document.querySelectorAll("a")].find(
        (a) => a.textContent?.trim().toLowerCase() === "book a call",
      );
      return {
        vh: window.innerHeight,
        header: box(document.querySelector("header")),
        card: box(document.querySelector("[data-hero-card]")),
        stamp: box(document.querySelector("[data-hero-stamp]")),
        headline: box(document.querySelector("h1")),
        tagline: box(document.querySelector("[data-hero-tagline]")),
        cta: box(cta),
      };
    });

    expect(m.card, "hero card missing").not.toBeNull();
    expect(m.stamp, "portrait stamp missing").not.toBeNull();
    expect(m.tagline, "tagline missing").not.toBeNull();
    expect(m.cta, "CTA missing").not.toBeNull();

    // Card bottom, tagline and CTA all inside the viewport.
    expect(m.card!.bottom).toBeLessThanOrEqual(m.vh);
    expect(m.tagline!.bottom).toBeLessThanOrEqual(m.vh);
    expect(m.cta!.bottom).toBeLessThanOrEqual(m.vh);

    // Headline top clears the sticky header .
    expect(m.headline!.top).toBeGreaterThanOrEqual(m.header!.bottom);
    // The stamp must not slide under the header, nor sit on the headline.
    expect(m.stamp!.top).toBeGreaterThanOrEqual(m.header!.bottom);
    expect(m.stamp!.bottom).toBeLessThanOrEqual(m.headline!.top + 4);
  });
}
