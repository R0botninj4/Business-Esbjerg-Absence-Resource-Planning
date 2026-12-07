import { expect, type APIRequestContext } from "@playwright/test";

export async function createTestEmployee(request: APIRequestContext) {
    // Log ind som admin for at kunne oprette testdata.
    const login = await request.post("/api/auth/login", {
        data: {
            email: "admin.e2e@businessesbjerg.com",
            password: "TestPassword123!"
        }
    });
    expect(login.status()).toBe(200);

    const start = `${new Date().getFullYear() - 2}-01-01`;

    // Opret ferieregler, hvis testdatabasen ikke har nogen.
    const history = await request.get("/api/holiday-rules");
    expect(history.status()).toBe(200);

    if ((await history.json()).length === 0) {
        const presets = await request.get("/api/holiday-rules/presets");
        expect(presets.status()).toBe(200);
        const settings = (await presets.json())[1];

        const rule = await request.post("/api/holiday-rules", {
            data: { effectiveFrom: start, settings }
        });
        expect(rule.status()).toBe(201);
    }

    // Et nyt navn gør, at testen kan køres flere gange.
    const email = `e2e-${Date.now()}@businessesbjerg.com`;

    const employee = await request.post("/api/employees", {
        data: {
            email,
            password: "TestPassword123!",
            type: 1,
            startDate: start,
            endDate: null
        }
    });
    expect(employee.status()).toBe(201);

    return email;
}