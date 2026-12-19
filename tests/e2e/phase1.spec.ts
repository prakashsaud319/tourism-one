import { expect, test } from "@playwright/test";
const routes = ["/", "/discover", "/smart-map", "/ai-trip-planner", "/local-connect", "/about", "/sign-in", "/get-started", "/tourist", "/business", "/community", "/admin"];
for (const route of routes) {
  test(`${route} opens`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.ok()).toBeTruthy();
    await expect(page.locator("body")).toContainText(/TOURISM ONE|workspace|portal|dashboard/i);
  });
}
test("search reaches a destination detail", async ({ page }) => {
  await page.goto("/discover?q=Rara");
  await expect(page.getByText("Rara Lake")).toBeVisible();
  await page.getByRole("link", { name: /view destination/i }).first().click();
  await expect(page).toHaveURL(/rara-lake/);
  await expect(page.getByText(/Source and verification/i)).toBeVisible();
});
