import { expect, test } from "@playwright/test";

/**
 * Booking is the site's one conversion path: tearing the ticket must uncover
 * live times, and picking one must lead to a form that books it, without the
 * page moving at any step. Also guards the CSP in next.config.ts (run against
 * `next start` to get prod headers). Open times are live, so this needs
 * network access; bookings are intercepted, so none is ever made.
 */
for (const vp of [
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

    let answer = 400;
    let sent: Record<string, unknown> = {};
    await page.route("https://api.cal.com/v2/bookings", (route) => {
      sent = route.request().postDataJSON();
      return route.fulfill({ status: answer, json: {} });
    });

    await page.goto("/");
    await page.locator("#booking").scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: /tear here/i }).click();
    const slots = page.locator("[data-slot]");
    await expect(slots.first()).toBeVisible({ timeout: 20_000 });
    await expect(page.locator("[data-sheet]")).toHaveCount(0);

    const height = () =>
      page.evaluate(() => document.documentElement.scrollHeight);
    const start = await height();
    const still = async (step: string) =>
      expect(await height(), `page height after ${step}`).toBe(start);

    await page.locator("[aria-pressed=false]:enabled").first().click();
    await still("another day");
    await page.getByRole("button", { name: "Next month" }).click();
    await still("next month");
    await page.getByRole("button", { name: "Previous month" }).click();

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
