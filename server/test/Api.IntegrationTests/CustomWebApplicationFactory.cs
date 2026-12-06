using Api.BackgroundServices;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Infra;
using Service;

namespace Api.IntegrationTests;

public class CustomWebApplicationFactory : WebApplicationFactory<Program>
{
    private readonly TestDatabase database = new TestDatabase();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");

        // API'et skal bruge vores testdatabase.
        builder.ConfigureAppConfiguration((context, config) =>
        {
            config.AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["ConnectionStrings:Default"] = database.ConnectionString
            });
        });

        // Vi styrer selv, hvornår ferie bogføres i testene.
        builder.ConfigureServices(services =>
        {
            var worker = services.Single(service =>
                service.ServiceType == typeof(IHostedService) &&
                service.ImplementationType == typeof(HolidayAccrualWorker));

            services.Remove(worker);
        });
    }
    public void CreateHolidayTestData()
    {
        using var scope = Services.CreateScope();

        var users = scope.ServiceProvider.GetRequiredService<UserService>();
        var rules = scope.ServiceProvider.GetRequiredService<HolidayRuleService>();
        var employees = scope.ServiceProvider.GetRequiredService<EmployeeService>();

        // Separate konti til systemejer og regnskab.
        var admin = users.Create(
            "admin@businessesbjerg.com", "TestPassword123!", "Admin");

        users.Create(
            "accounting@businessesbjerg.com", "TestPassword123!", "Accounting");

        // Historiske regler giver medarbejderen mulighed for at optjene ferie.
        var start = new DateOnly(DateTime.Today.Year - 2, 1, 1);
        var settings = rules.GetPresets()[1];

        rules.Create(start, settings, admin.Id);

        // Fuldtid opretter automatisk en standardarbejdsplan.
        employees.Create(
            "holiday@businessesbjerg.com",
            "TestPassword123!",
            EmploymentType.FullTime,
            start,
            null,
            null);
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);

        if (disposing)
        {
            database.Dispose();
        }
    }
}