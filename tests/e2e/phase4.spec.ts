import { expect, test, type Page } from "@playwright/test";
import { viewAs } from "./helpers";
import AxeBuilder from "@axe-core/playwright";


async function noBlockingViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  const blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(blocking, JSON.stringify(blocking.map((v) => [v.id, v.nodes.length]))).toEqual([]);
}

test("a designer builds a course and the director approves and publishes it", async ({ page }) => {
  // About a dozen server actions plus two accessibility scans: longer than the default 30 seconds on a CI runner.
  test.setTimeout(120_000);
  await viewAs(page, "designer");
  await page.goto("/author");
  await noBlockingViolations(page);
  await page.getByLabel("Course title", { exact: true }).fill("Certified Cybersecurity for Trustees");
  await page.getByRole("button", { name: "Create the draft" }).click();
  await expect(page.getByTestId("draft-summary")).toContainText("Version 1");

  await page.getByLabel("Objective", { exact: true }).fill("Name the certified-provider rule and where to check a provider");
  await page.locator("select[name=competency]").selectOption("ethics");
  await page.getByRole("button", { name: "Add objective" }).click();
  await expect(page.getByText("Name the certified-provider rule and where to check a provider (").first()).toBeVisible();

  for (const [prompt, right] of [
    ["Who certifies cybersecurity training providers under the new rule?", "The state"],
    ["Where does the course credit go when you finish?", "Your learning record"],
  ]) {
    await page.getByLabel("Question", { exact: true }).fill(prompt);
    await page.getByLabel("Answer 1", { exact: true }).fill(right);
    await page.getByLabel("Answer 2", { exact: true }).fill("Each trustee");
    await page.getByLabel("Answer 3", { exact: true }).fill("Nobody");
    await page.getByRole("button", { name: "Add question" }).click();
    // Wait for the server action to finish and the form to reset before filling it again.
    await expect(page.getByText(`${prompt} Answer: ${right}`).first()).toBeVisible();
    await expect(page.getByLabel("Question", { exact: true })).toHaveValue("");
  }
  await noBlockingViolations(page);
  await page.getByRole("button", { name: "Submit for approval" }).click();
  await expect(page.getByTestId("author-done")).toContainText("Submitted");

  await viewAs(page, "director");
  await page.goto("/author");
  await page.getByRole("button", { name: "Approve version 1" }).click();
  await expect(page.getByTestId("author-done")).toContainText("Approved");
  await expect(page.getByRole("button", { name: "Publish version 1" })).toBeVisible();
  await page.getByRole("button", { name: "Publish version 1" }).click();
  await expect(page.getByTestId("trail")).toContainText("Approved by the BDS director");
  await expect(page.getByTestId("trail")).toContainText("Published to the catalog by the BDS director");

  await page.goto("/catalog");
  await expect(page.getByTestId("authored-in-catalog")).toContainText("Certified Cybersecurity for Trustees");
});

test("one rule edit changes every trustee's status", async ({ page }) => {
  await viewAs(page, "director");
  await page.goto("/director");
  const before = await page.getByTestId("targets").textContent();

  await page.goto("/rules");
  await page.locator("select[name=code]").selectOption("CYBER");
  await page.getByLabel("Minimum hours", { exact: true }).fill("2");
  await page.getByRole("button", { name: "Save rule change" }).click();
  await expect(page.getByTestId("rule-edit-status")).toContainText("now needs 2 hours");

  await page.goto("/director");
  expect(await page.getByTestId("targets").textContent()).not.toEqual(before);

  await page.goto("/rules");
  await page.getByRole("button", { name: "Undo the change" }).click();
  await expect(page.getByText("back to the published values")).toBeVisible();
});

test("the director's view shows needs, budget as a percent of plan and no dollar amounts", async ({ page }) => {
  await viewAs(page, "director");
  await page.goto("/director");
  await noBlockingViolations(page);
  await expect(page.getByTestId("needs")).toContainText("Gap.");
  await expect(page.getByTestId("budget")).toContainText("% of plan");
  expect(await page.locator("main").textContent()).not.toMatch(/\$\s?\d/);
});
