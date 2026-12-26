import { expect, test } from "@playwright/test";

/**
 * Booking is the site's one conversion path: tearing the ticket must uncover
 * live times, and picking one must lead to a form that books it, without the
 * page moving at any step. Also guards the CSP in next.config.ts (run against
 * `next start` to get prod headers). Open times are live, so this needs
 * network access; bookings are intercepted, so none is ever made.
 */
for (const vp of [
  { width: 3840, height: 2160 },
  { width: 1440, height: 900 },
  { width: 820, height: 1180 },
  { width: 390, height: 844 },
  { width: 320, height: 640 },
]) {
  test(`books a call without the page moving at ${vp.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(vp);
    const violations: string[] = [];
    await page.exposeFunction("cspViolation", (v: string) =>
      violations.push(v),
    );
    await page.addInitScript(() =>
      document.addEventListener("securitypolicyviolation", (e) =>
        (
          window as unknown as { cspViolation: (v: string) => void }
        ).cspViolation(`${e.violatedDirective} ${e.blockedURI}`),
      ),
    );

    // The calendar and its times take turns, and the stub is at the bottom.
    const small = vp.width < 1024;
    const slots = page.locator("[data-slot]");
    let answer = 400;
    let sent: Record<string, unknown> = {};
    await page.route("https://api.cal.com/v2/bookings", (route) => {
      sent = route.request().postDataJSON();
      return route.fulfill({ status: answer, json: {} });
    });

    await page.goto("/");
    await page.locator("#booking").scrollIntoViewIfNeeded();
    // Loaded, but still under the ticket.
    await slots.first().waitFor({ state: "attached", timeout: 20_000 });
    const height = () =>
      page.evaluate(() => document.documentElement.scrollHeight);
    const start = await height();
    const seam = await page.evaluate(() => {
      const [sheet, stub] = ["sheet", "stub"].map((name) =>
        document.querySelector(`[data-${name}]`)!.getBoundingClientRect(),
      );
      return stub.top >= sheet.bottom - 1 ? "below" : "beside";
    });
    expect(seam).toBe(small ? "below" : "beside");
    await page.getByRole("button", { name: /tear here/i }).click();
    const days = page.locator("[aria-pressed=false]:enabled");
    await expect(page.locator("[data-step=days] h3")).toBeVisible();
    await expect(page.locator("[data-sheet]")).toHaveCount(0);

    // Card at the top of the screen: from here no step should scroll either.
    await page.evaluate(() =>
      window.scrollBy({
        top:
          document.querySelector(".ticket")!.getBoundingClientRect().top - 72,
        behavior: "instant",
      }),
    );
    const top = await page.evaluate(() => Math.round(scrollY));
    const still = async (step: string) => {
      expect(await height(), `page height after ${step}`).toBe(start);
      if (vp.height < 700) return; // too short to see a whole step at once
      await page.waitForTimeout(400); // a smooth scroll would show by now
      const now = await page.evaluate(() => Math.round(scrollY));
      expect(now, `scroll after ${step}`).toBe(top);
    };

    await still("the tear");
    // This month may be down to its last open day; the next one never is.
    const next = page.getByRole("button", { name: "Next month" });
    await next.click();
    await still("next month");
    await page.getByRole("button", { name: "Previous month" }).click();
    await still("previous month");
    await next.click();
    await days.first().click();
    await expect(slots.first()).toBeVisible();
    await still("another day");
    if (small) {
      await page.getByRole("button", { name: "Change day" }).click();
      await still("back to the days");
      await days.first().click();
    }

    await slots.last().click();
    const name = page.getByLabel("Name");
    await expect(name).toBeVisible();
    await expect(
      page.locator("[data-step=details] h3"),
      "the form is brought into view",
    ).toBeInViewport();
    await still("a time");
    await page.getByRole("button", { name: "Change time" }).click();
    await expect(slots.first()).toBeVisible();
    await still("back");

    await slots.first().click();
    await name.fill("Test Person");
    await page.getByLabel("Email").fill("test@example.com");
    await page.getByRole("button", { name: "Book the call" }).click();
    await expect(page.getByText("That didn't go through")).toBeVisible();
    await still("a refusal");

    answer = 201;
    await page.getByRole("button", { name: "Book the call" }).click();
    await expect(
      page.getByRole("heading", { name: "See you then" }),
    ).toBeInViewport();
    await still("booking");
    expect(sent).toMatchObject({
      eventTypeSlug: "15min",
      attendee: { name: "Test Person", email: "test@example.com" },
    });
    expect(violations, "CSP blocked something on the booking path").toEqual([]);
  });
}
