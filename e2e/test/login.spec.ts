import { test, expect } from "@playwright/test";

test("Admin can log in and out", async ({ page }) => {
    // Åbn login og udfyld felterne.
    await page.goto("/login");
    await page.getByLabel("Email").fill("admin.e2e@businessesbjerg.com");
    await page.getByLabel("Password").fill("TestPassword123!");

    // Log ind og kontrollér, at admin får den rigtige side.
    await page.getByRole("button", { name: "Log in", exact: true }).click();
    await expect(page).toHaveURL("http://localhost:3001/admin");

    // Log ud og kontrollér, at login vises igen.
    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL("http://localhost:3001/login");
    await expect(page.getByLabel("Email")).toBeVisible();
});