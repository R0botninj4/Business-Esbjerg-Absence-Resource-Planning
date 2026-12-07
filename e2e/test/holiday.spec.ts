import { test, expect, type Page } from "@playwright/test";
import { createTestEmployee } from "../testData";

test("Employee can request and get holiday approved", async ({ page, request }) => {
    test.setTimeout(60000);

    // Opret testmedarbejderen og log ind.
    const email = await createTestEmployee(request);
    await login(page, email);

    // Vælg en mandag mindst to måneder fremme.
    const date = new Date();
    date.setUTCMonth(date.getUTCMonth() + 2);

    while (date.getUTCDay() !== 1) {
        date.setUTCDate(date.getUTCDate() + 1);
    }

    const holidayDate = date.toISOString().slice(0, 10);

    // Medarbejderen ansøger om ferie.
    await page.getByRole("link", {
        name: "Request holiday",
        exact: true
    }).click();

    await page.getByLabel("Start date").fill(holidayDate);
    await page.getByLabel("End date").fill(holidayDate);
    await page.getByRole("button", { name: "Confirm request" }).click();

    await expect(page.getByRole("status")).toContainText(
        "Your request has been saved"
    );

    await page.getByRole("link", {
        name: "My requests",
        exact: true
    }).click();

    await expect(page.getByRole("heading", {
        name: "Pending (1)",
        exact: true
    })).toBeVisible();

    // Skift fra medarbejder til regnskab.
    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL("http://localhost:3001/login");
    await login(page, "accounting.e2e@businessesbjerg.com");

    // Vælg medarbejderens ansøgning.
    const name = email.replace("@businessesbjerg.com", "");

    await page.getByRole("button", { name }).click();

    await expect(page.getByRole("heading", {
        name,
        exact: true
    })).toBeVisible();

    // Regnskabet skriver en kommentar og godkender.
    await page.getByLabel("Comment (required when declining)")
        .fill("Godkendt i E2E-testen");

    await page.getByRole("button", {
        name: "Approve",
        exact: true
    }).click();

    await expect(page.getByText(
        "The request has been approved and the hours reserved.",
        { exact: true }
    )).toBeVisible();

    // Skift tilbage til medarbejderen.
    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL("http://localhost:3001/login");
    await login(page, email);

    await page.getByRole("link", {
        name: "My requests",
        exact: true
    }).click();

    // Kontrollér, at godkendelsen er gemt efter genindlæsning.
    await page.reload();

    await expect(page.getByRole("heading", {
        name: "Approved (1)",
        exact: true
    })).toBeVisible();

    await expect(page.getByText("Godkendt i E2E-testen")).toBeVisible();
});

// Samme login bruges til medarbejderen og regnskabet.
async function login(page: Page, email: string) {
    await page.goto("/login");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill("TestPassword123!");
    await page.getByRole("button", { name: "Log in", exact: true }).click();
    await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();
}