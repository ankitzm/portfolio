import { expect, test } from "@playwright/test";

/** Every stamp lands under the header, and those below it don't budge. */
for (const vp of [
  { width: 390, height: 844 },
  { width: 1470, height: 833 },
  { width: 2560, height: 1440 },
]) {
  test(`stamps stack in place at ${vp.width}px`, async ({ page }) => {
    await page.setViewportSize(vp);
    await page.goto("/");
    await page.waitForTimeout(500);
    const shifts = await page.evaluate(async () => {
      const stamps = [...document.querySelectorAll("#projects > ul > li")];
      const list = document.querySelector("#projects > ul")!;
      const bar = document.querySelector("header")!.offsetHeight;
      const top = (el: Element) => el.getBoundingClientRect().top;
      const start = top(list) + scrollY - bar;
      const length = list.clientHeight - (innerHeight - bar);
      const landed = new Set<Element>();
      const shifts: string[] = [];
      for (let i = 0; i <= 60; i++) {
        scrollTo({ top: start + (length * i) / 60, behavior: "instant" });
        await new Promise((done) => requestAnimationFrame(done));
        stamps.forEach((el, n) => {
          const off = Math.abs(top(el) - bar);
          if (off <= 2) landed.add(el);
          else if (landed.has(el)) shifts.push(`stamp ${n + 1} by ${off}`);
        });
      }
      if (landed.size < stamps.length) shifts.push(`${landed.size} landed`);
      return shifts;
    });
    expect(shifts).toEqual([]);
  });
}
