import { expect, test } from "@playwright/test";

/**
 * The opening scene. An envelope is landscape on every screen, the letter
 * comes out folded and never outgrows its envelope, and it unfolds to fill
 * the screen with a piece of text inside each of its three parts.
 */
for (const vp of [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 820, height: 1180 },
  { width: 844, height: 390 },
  { width: 1440, height: 900 },
  { width: 2560, height: 1440 },
  { width: 3840, height: 2160 },
]) {
  test(`letter leaves its envelope at ${vp.width}x${vp.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(vp);
    await page.goto("/");
    await page.waitForTimeout(500);

    const envelope = await page.locator("[data-hero-card]").evaluate((el) => ({
      width: (el as HTMLElement).offsetWidth,
      height: (el as HTMLElement).offsetHeight,
    }));
    expect(envelope.width).toBeGreaterThan(envelope.height * 1.25);
    await expect(
      page.locator(".scene").getByRole("link", { name: "Book a call" }),
    ).toBeInViewport({ ratio: 1 });

    const seen = await page.evaluate(async (once) => {
      const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
      const letter = $(".scene-letter");
      const length = $(".scene").offsetHeight - $(".scene-stage").offsetHeight;
      const parts = [...letter.querySelectorAll("[data-fold]")];
      let spill = 0;
      let early = false;
      for (let i = 0; i <= 40; i++) {
        const top = (0.36 + (0.64 * i) / 40) * length;
        window.scrollTo({ top, behavior: "instant" });
        await new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(done)),
        );
        const pocket = $(".scene-back").getBoundingClientRect();
        if (pocket.top < innerHeight) {
          const [top, middle, bottom] = parts.map((el) =>
            el.getBoundingClientRect(),
          );
          // Folded, the ends lie within the middle part; on a large screen
          // the top one doesn't, so the greeting always shows.
          early ||=
            (once ? top.bottom > middle.top + 1 : top.top < middle.top - 1) ||
            bottom.bottom > middle.bottom + 1;
          spill = Math.max(
            spill,
            letter.getBoundingClientRect().width - pocket.width,
          );
        }
      }
      const box = letter.getBoundingClientRect();
      return {
        spill,
        early,
        bottom: box.bottom,
        share: Math.max(box.width / innerWidth, box.height / innerHeight),
        bodyText: parseFloat(getComputedStyle(document.body).fontSize),
        flaps: [...document.querySelectorAll(".scene-back > .origin-top")].map(
          (el) => el.getBoundingClientRect().top,
        ),
        text: parts.map((el) => {
          const range = document.createRange();
          range.selectNodeContents(el.querySelector("p")!);
          const r = range.getBoundingClientRect();
          return [
            (r.top - box.top) / box.height,
            (r.bottom - box.top) / box.height,
          ];
        }),
      };
    }, vp.width >= 1024);
    expect(seen.spill, "letter wider than its envelope").toBeLessThanOrEqual(0);
    expect(seen.early, "unfolds inside its envelope").toBe(false);
    expect(seen.bottom).toBeLessThanOrEqual(vp.height);
    if (vp.width >= 1024) expect(seen.share).toBeLessThanOrEqual(0.901);
    // Body text keeps its size relative to the screen on 2K and 4K.
    if (vp.width >= 2560)
      expect(seen.bodyText / vp.width).toBeGreaterThan(0.0085);
    expect(seen.flaps).toHaveLength(1);
    expect(seen.flaps[0], "flap left on screen").toBeGreaterThanOrEqual(
      vp.height,
    );
    const parts = [0, 0.24, 0.62, 1];
    seen.text.forEach(([top, bottom], i) => {
      expect(top, `part ${i + 1} top`).toBeGreaterThanOrEqual(parts[i]);
      expect(bottom, `part ${i + 1} bottom`).toBeLessThanOrEqual(parts[i + 1]);
    });
  });
}

test("reduced motion shows envelope and letter without errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("[data-hero-card]")).toBeVisible();
  await expect(page.locator(".scene-letter")).toBeVisible();
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
