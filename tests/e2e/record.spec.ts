import { expect, test, type Page } from "@playwright/test";

async function viewAs(page: Page, persona: string) {
  await page.goto("/");
  await page.getByLabel("View as").selectOption(persona);
  await page.getByRole("button", { name: "View" }).click();
}

test("the record shows status with the official-record notice", async ({ page }) => {
  await viewAs(page, "experienced-trustee");
  await page.goto("/record");
  await expect(page.getByTestId("record-notice")).toContainText("The district is the official recordkeeper");
  await expect(page.getByTestId("req-CYBER")).toContainText("Deficient");
});

test("the recordkeeper adds outside cybersecurity credit and the status changes", async ({ page }) => {
  await viewAs(page, "recordkeeper");
  await page.goto("/record?trustee=t-d01-1");
  await expect(page.getByTestId("req-CYBER")).toContainText("Deficient");

  await page.goto("/board/credit?trustee=t-d01-1");
  await page.getByLabel("Counts toward").selectOption("cybersecurity");
  await page.getByRole("button", { name: "Add credit" }).click();

  await expect(page.getByTestId("credit-added")).toBeVisible();
  await expect(page.getByTestId("req-CYBER")).toContainText("Complete");

  await page.goto("/record/history?trustee=t-d01-1");
  await expect(page.getByTestId("record-entry").first()).toContainText("entered by the district recordkeeper");
});

test("the announcement names the deficient trustee and the posting reminder", async ({ page }) => {
  await viewAs(page, "board-president");
  await page.goto("/board/announcement");
  await expect(page.getByTestId("minutes-text")).toContainText("deficient");
  await expect(page.getByTestId("posting-reminder")).toContainText("10 business days");
});

test("a trustee cannot open another trustee's record", async ({ page }) => {
  await viewAs(page, "new-trustee");
  await page.goto("/record?trustee=t-d03-4");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Requirements");
  await expect(page.getByText("isn't open to the persona")).toBeVisible();
});

test("the export downloads CSV and JSON", async ({ request, page }) => {
  await viewAs(page, "experienced-trustee");
  const csv = await page.request.get("/record/export?format=csv");
  expect(csv.headers()["content-type"]).toContain("text/csv");
  expect(await csv.text()).toContain("Synthetic demonstration data");
  const json = await page.request.get("/record/export?format=json");
  expect((await json.json()).statements.length).toBeGreaterThan(0);
  const anonymous = await request.get("/record/export?format=json&trustee=t-d99-9");
  expect(anonymous.status()).toBe(403);
});
