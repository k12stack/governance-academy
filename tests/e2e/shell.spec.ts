import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Every route in the app. Add new routes here so the banner, noindex and axe checks cover them.
export const ROUTES = [
  "/",
  "/about",
  "/record",
  "/record/history",
  "/pathways",
  "/rules",
  "/board",
  "/board/credit",
  "/board/announcement",
  "/catalog",
  "/catalog/c-ai",
  "/programs/boi",
  "/verify",
  "/author",
  "/author/preview",
  "/director",
  "/connects",
  "/ownership",
];

for (const route of ROUTES) {
  test.describe(`route ${route}`, () => {
    test("shows the demonstration banner and synthetic-data footer", async ({ page }) => {
      await page.goto(route);
      const banner = page.getByTestId("demo-banner");
      await expect(banner).toBeVisible();
      await expect(banner).toContainText("Not a TASB product or service");
      await expect(page.getByTestId("synthetic-footer")).toHaveText("Synthetic data");
    });

    test("is excluded from search engines", async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.headers()["x-robots-tag"]).toBe("noindex, nofollow");
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    });

    test("has no serious or critical accessibility violations (light and dark)", async ({ page }) => {
      for (const theme of ["light", "dark"]) {
        await page.addInitScript((t) => localStorage.setItem("ga_theme", t), theme);
        await page.goto(route);
        const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
        const blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        expect(blocking, JSON.stringify(blocking.map((v) => [v.id, v.nodes.length]))).toEqual([]);
      }
    });

    test("fits a 380px screen without sideways scrolling", async ({ page }) => {
      await page.setViewportSize({ width: 380, height: 800 });
      await page.goto(route);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}

test("robots.txt disallows everything", async ({ request }) => {
  const body = await (await request.get("/robots.txt")).text();
  expect(body).toMatch(/Disallow: \//);
});

test("persona switcher changes the view", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Viewing as New trustee")).toBeVisible();
  await page.getByLabel("View as").selectOption("director");
  await page.getByRole("button", { name: "View" }).click();
  await expect(page.getByText("Viewing as BDS director")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Evelyn Marchetti");
});
