using System.Net;
using System.Net.Http.Json;
using Infra;
using LinqToDB;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.AspNetCore.Mvc.Testing;
using Service;

namespace Api.IntegrationTests;

public class MainHolidayTests
{
    [Fact]
    public async Task OverviewUsesOwnSavedApprovalAndRemovesCancelledHoliday()
    {
        using var factory = new CustomWebApplicationFactory();
        factory.CreateHolidayTestData();
        var options = new WebApplicationFactoryClientOptions { BaseAddress = new Uri("https://localhost") };
        using var employee = factory.CreateClient(options);
        using var accounting = factory.CreateClient(options);
        using var anonymous = factory.CreateClient(options);
        await employee.PostAsJsonAsync("/api/auth/login", new { email = "holiday@businessesbjerg.com", password = "TestPassword123!" });
        await accounting.PostAsJsonAsync("/api/auth/login", new { email = "accounting@businessesbjerg.com", password = "TestPassword123!" });

        int year = DateTime.Today.Year + 1;
        string path = $"/api/holiday-requests/main-holiday?year={year}";
        Assert.Equal(HttpStatusCode.Unauthorized, (await anonymous.GetAsync(path)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await accounting.GetAsync(path)).StatusCode);
        Assert.Empty((await employee.GetFromJsonAsync<MainHolidayOverview>(path))!.Approved);

        var start = new DateOnly(year, 7, 1);
        while (start.DayOfWeek != DayOfWeek.Monday) start = start.AddDays(1);
        using var created = await employee.PostAsJsonAsync("/api/holiday-requests", new
        {
            account = 1, startDate = start, endDate = start.AddDays(18)
        });
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        var booking = (await created.Content.ReadFromJsonAsync<HolidayRequest>())!;
        var pending = (await employee.GetFromJsonAsync<MainHolidayOverview>(path))!;
        Assert.Empty(pending.Approved);
        Assert.Equal(booking.Id, Assert.Single(pending.Pending).RequestId);

        var decision = await accounting.PostAsJsonAsync($"/api/holiday-requests/{booking.Id}/decision", new { approve = true, comment = "Godkendt" });
        Assert.Equal(HttpStatusCode.OK, decision.StatusCode);

        // En nyere regel må ikke ændre klassifikationen af den allerede godkendte booking.
        using var scope = factory.Services.CreateScope();
        var rules = scope.ServiceProvider.GetRequiredService<HolidayRuleService>();
        var users = scope.ServiceProvider.GetRequiredService<UserService>();
        var settings = rules.GetPresets()[1];
        settings.MainHolidayDays = 30;
        rules.Create(start.AddDays(-1), settings, users.List().Single(user => user.Role == "Admin").Id);
        var db = scope.ServiceProvider.GetRequiredService<MyDatabaseConnection>();
        int usageBefore = db.HolidayUsage.Count();
        var approved = (await employee.GetFromJsonAsync<MainHolidayOverview>(path))!;
        var item = Assert.Single(approved.Approved);
        Assert.Equal(15, item.RequiredDays);
        Assert.Equal(new DateOnly(year, 5, 1), item.WindowStart);
        Assert.Equal(new DateOnly(year, 9, 30), item.WindowEnd);
        Assert.Empty(approved.Pending);
        Assert.Equal(usageBefore, db.HolidayUsage.Count());

        var requested = await employee.PostAsync($"/api/holiday-requests/{booking.Id}/cancellation", null);
        Assert.Equal(HttpStatusCode.OK, requested.StatusCode);
        Assert.True(Assert.Single((await employee.GetFromJsonAsync<MainHolidayOverview>(path))!.Approved).CancellationPending);
        var cancelled = await accounting.PostAsJsonAsync($"/api/holiday-requests/{booking.Id}/cancellation/decision", new { approve = true, comment = "" });
        Assert.Equal(HttpStatusCode.OK, cancelled.StatusCode);
        Assert.Empty((await employee.GetFromJsonAsync<MainHolidayOverview>(path))!.Approved);
    }
}
