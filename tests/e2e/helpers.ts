import { expect, type Page } from "@playwright/test";

/** Switch persona with the "View as" form and wait until the server has set the cookie. */
export async function viewAs(page: Page, persona: string) {
  await page.goto("/");
  await page.getByLabel("View as").selectOption(persona);
  await page.getByRole("button", { name: "View" }).click();
  await expect
    .poll(async () => (await page.context().cookies()).find((c) => c.name === "ga_persona")?.value)
    .toBe(persona);
}
