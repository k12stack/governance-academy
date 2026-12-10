import { expect, test, type Page } from "@playwright/test";

async function viewAs(page: Page, persona: string) {
  await page.goto("/");
  await page.getByLabel("View as").selectOption(persona);
  await page.getByRole("button", { name: "View" }).click();
}

test("a new trustee finishes the AI course and the requirement turns complete", async ({ page }) => {
  await viewAs(page, "new-trustee");
  await page.goto("/record");
  await expect(page.getByTestId("req-AI")).not.toContainText("Complete");

  await page.goto("/catalog/c-ai");
  await page.getByRole("button", { name: "Enroll and start" }).click();

  // Lesson 1: video with captions and a transcript.
  await expect(page.locator("video track[kind=captions]")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Transcript" })).toBeVisible();
  await page.getByRole("button", { name: "Next lesson" }).click();

  // Lesson 2: reading.
  await page.getByRole("button", { name: "Next lesson" }).click();

  // Lesson 3: knowledge check. A wrong set first, then the right answers.
  await page.getByLabel("Choosing the vendor").check();
  await page.getByLabel("Which color the app uses").check();
  await page.getByLabel("Nothing further").check();
  await page.getByLabel("How many staff will use it").check();
  await page.getByRole("button", { name: "Submit answers" }).click();
  await expect(page.getByRole("alert")).toContainText("You got 0 of 4");

  await page.getByLabel("Setting direction and asking how well it works").check();
  await page.getByLabel("Where student information is stored and who can see it").check();
  await page.getByLabel("A report on use and results at an agreed interval").check();
  await page.getByLabel("Which district goal the tool serves").check();
  await page.getByRole("button", { name: "Submit answers" }).click();

  await expect(page.getByTestId("completion-message")).toContainText("posted to your record");

  // Evaluation feeds the director's view.
  for (let i = 0; i < 5; i++) await page.locator(`input[name=r${i}][value="5"]`).check();
  await page.getByRole("button", { name: "Send evaluation" }).click();
  await expect(page.getByRole("status")).toContainText("Thank you");

  await page.getByRole("link", { name: "View your certificate" }).click();
  await expect(page.getByTestId("certificate")).toContainText("AI and the Board");
  const certId = (await page.getByTestId("certificate").locator(".font-mono").textContent())?.trim();
  expect(certId).toMatch(/^GA-/);

  await page.goto(`/verify?id=${certId}`);
  await expect(page.getByTestId("verify-result")).toContainText("Valid");

  await page.goto("/record");
  await expect(page.getByTestId("req-AI")).toContainText("Complete");
});

test("the board president checks in to a live session with the facilitator's code", async ({ page }) => {
  await viewAs(page, "consultant");
  await page.goto("/programs/boi");
  await expect(page.getByTestId("session-boi-live-2")).toContainText("PECAN-552");

  await viewAs(page, "board-president");
  await page.goto("/programs/boi");
  const session = page.getByTestId("session-boi-live-2");
  await session.getByLabel("Check-in code from the facilitator").fill("WRONG-1");
  await session.getByRole("button", { name: "Check in" }).click();
  await expect(page.getByRole("alert")).toContainText("doesn't match");

  await page.getByTestId("session-boi-live-2").getByLabel("Check-in code from the facilitator").fill("pecan-552");
  await page.getByTestId("session-boi-live-2").getByRole("button", { name: "Check in" }).click();
  await expect(page.getByRole("status")).toContainText("checked in");

  await page.goto("/record/history");
  await expect(page.getByText("BOI live session 2")).toBeVisible();
});
