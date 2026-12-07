import { defineConfig } from "@playwright/test";

export default defineConfig({
    testDir: "./test",
    workers: 1,

    use: {
        browserName: "chromium",
        baseURL: "http://localhost:3001",
        trace: "retain-on-failure"
    },

    webServer: [
        {
            name: "Test API",
            command: "dotnet run --project server/Api/Api.csproj --no-launch-profile --urls http://localhost:5160",
            cwd: "..",
            url: "http://localhost:5160/openapi/v1.json",
            timeout: 120000,

            env: {
                ASPNETCORE_ENVIRONMENT: "Development",
                ConnectionStrings__Default:
                    "Host=localhost;Port=5433;Database=holiday_e2e;Username=postgres;Password=postgres",

                SeedAdminEmail: "admin.e2e@businessesbjerg.com",
                SeedAdminPassword: "TestPassword123!",

                SeedAccountingEmail: "accounting.e2e@businessesbjerg.com",
                SeedAccountingPassword: "TestPassword123!",

                SeedEmployeeEmail: "employee.e2e@businessesbjerg.com",
                SeedEmployeePassword: "TestPassword123!"
            }
        },
        {
            name: "Test frontend",
            command: "bun run dev",
            cwd: "../Client",
            url: "http://localhost:3001",
            timeout: 60000,

            env: {
                PORT: "3001",
                API_URL: "http://localhost:5160"
            }
        }
    ]
});