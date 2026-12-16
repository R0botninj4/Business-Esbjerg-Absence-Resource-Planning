using System.Net;
using System.Net.Http.Json;
using Infra;
using Microsoft.AspNetCore.Mvc.Testing;
using Service;
using Microsoft.Extensions.DependencyInjection;

namespace Api.IntegrationTests;

public class HolidayTests
{
    [Fact]
    public async Task EmployeeCanRequestApproveAndCancelHoliday()
    {
        // Arrange: Medarbejder og regnskab logger ind hver for sig.
        using var factory = new CustomWebApplicationFactory();
        factory.CreateHolidayTestData();
        using var employee = await Login(factory, "holiday@businessesbjerg.com");
        using var accounting = await Login(factory, "accounting@businessesbjerg.com");

        // Vælg en mandag mindst to måneder fremme.
        var date = DateOnly.FromDateTime(DateTime.Today).AddMonths(2);
        while (date.DayOfWeek != DayOfWeek.Monday)
        {
            date = date.AddDays(1);
        }

        // 1. Medarbejderen ansøger om ferie.
        using var response = await employee.PostAsJsonAsync("/api/holiday-requests",
            new { account = 1, startDate = date, endDate = date });
        var request = await ReadRequest(response, HttpStatusCode.Created);
        Assert.Equal("pending", request.Status);

        // Gem saldoen på feriedatoen før godkendelse.
        var user = await employee.GetFromJsonAsync<User>("/api/auth/me");
        Assert.NotNull(user);
        var balancePath = $"/api/users/{user.Id}/holiday-balances/forecast?date={date:yyyy-MM-dd}";
        var before = await employee.GetFromJsonAsync<HolidayBalanceResult>(balancePath);
        Assert.NotNull(before);

        // 2. Regnskabet godkender ferien.
        var path = $"/api/holiday-requests/{request.Id}";
        using var decision = await accounting.PostAsJsonAsync(path + "/decision",
            new { approve = true, comment = "" });
        var approved = await ReadRequest(decision);
        Assert.Equal("approved", approved.Status);

        // Godkendelsen skal reservere feriens timer.
        var reserved = await employee.GetFromJsonAsync<HolidayBalanceResult>(balancePath);
        Assert.NotNull(reserved);
        Assert.Equal(before.WeeksOneToFiveHours - approved.Hours, reserved.WeeksOneToFiveHours);

        // 3. Medarbejderen beder om at annullere ferien.
        using var cancellation = await employee.PostAsync(path + "/cancellation", null);
        var pendingCancellation = await ReadRequest(cancellation);
        Assert.Equal("pending", pendingCancellation.CancellationStatus);

        // 4. Regnskabet godkender annulleringen.
        using var cancellationDecision = await accounting.PostAsJsonAsync(path + "/cancellation/decision",
            new { approve = true, comment = "" });
        var cancelled = await ReadRequest(cancellationDecision);
        Assert.Equal("cancelled", cancelled.Status);
        Assert.Equal("approved", cancelled.CancellationStatus);

        // Annulleringen skal frigive timerne igen.
        var restored = await employee.GetFromJsonAsync<HolidayBalanceResult>(balancePath);
        Assert.NotNull(restored);
        Assert.Equal(before.WeeksOneToFiveHours, restored.WeeksOneToFiveHours);

        // To sammenhængende ansøgninger skal tilsammen kunne være hovedferie.
        var summer = new DateOnly(DateTime.Today.Year + 1, 7, 1);
        while (summer.DayOfWeek != DayOfWeek.Monday) summer = summer.AddDays(1);
        using var firstWeek = await employee.PostAsJsonAsync("/api/holiday-requests",
            new { account = 1, startDate = summer, endDate = summer.AddDays(4) });
        var firstBooking = await ReadRequest(firstWeek, HttpStatusCode.Created);
        using var nextWeeks = await employee.PostAsJsonAsync("/api/holiday-requests",
            new { account = 1, startDate = summer.AddDays(7), endDate = summer.AddDays(18) });
        var nextBooking = await ReadRequest(nextWeeks, HttpStatusCode.Created);
        foreach (var booking in new[] { firstBooking, nextBooking })
        {
            using var approval = await accounting.PostAsJsonAsync($"/api/holiday-requests/{booking.Id}/decision",
                new { approve = true, comment = "" });
            await ReadRequest(approval);
        }
        var overview = await employee.GetFromJsonAsync<MainHolidayOverview>(
            $"/api/holiday-requests/main-holiday?year={summer.Year}");
        Assert.NotNull(overview);
        var mainHoliday = Assert.Single(overview.Approved);
        Assert.Equal(summer, mainHoliday.StartDate);
        Assert.Equal(summer.AddDays(18), mainHoliday.EndDate);

    }

    [Fact]
    public async Task HolidayIsNotPostedTwice()
    {
        // Arrange: Start med en medarbejder, som har optjent ferie.
        using var factory = new CustomWebApplicationFactory();
        factory.CreateHolidayTestData();
        using var employee = await Login(factory, "holiday@businessesbjerg.com");

        var user = await employee.GetFromJsonAsync<User>("/api/auth/me");
        Assert.NotNull(user);

        var path = $"/api/users/{user.Id}/holiday-balances/reconcile";

        // Act: Bogfør den manglende ferie.
        using var firstResponse = await employee.PostAsync(path, null);
        Assert.Equal(HttpStatusCode.OK, firstResponse.StatusCode);

        var first = await firstResponse.Content
            .ReadFromJsonAsync<HolidayBalanceResult>();

        Assert.NotNull(first);
        Assert.True(first.WeeksOneToFiveHours > 0);

        // Act: Forsøg at bogføre igen.
        using var secondResponse = await employee.PostAsync(path, null);
        Assert.Equal(HttpStatusCode.OK, secondResponse.StatusCode);

        var second = await secondResponse.Content
            .ReadFromJsonAsync<HolidayBalanceResult>();

        // Assert: Saldoen skal være den samme.
        Assert.NotNull(second);
        Assert.Equal(first.WeeksOneToFiveHours, second.WeeksOneToFiveHours);
        Assert.Equal(first.SixthWeekHours, second.SixthWeekHours);
    }
    [Fact]
    public async Task ForecastDoesNotPostHoliday()
    {
        // Arrange: Start API'et med egne testdata.
        using var factory = new CustomWebApplicationFactory();
        factory.CreateHolidayTestData();
        using var employee = await Login(factory, "holiday@businessesbjerg.com");

        var user = await employee.GetFromJsonAsync<User>("/api/auth/me");
        Assert.NotNull(user);

        using var scope = factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<MyDatabaseConnection>();

        int monthsBefore = db.HolidayAccrualMonths.Count();
        int daysBefore = db.HolidayAccrualDays.Count();
        var date = DateOnly.FromDateTime(DateTime.Today).AddMonths(2);

        // Act: Beregn den forventede saldo på en fremtidig dato.
        var forecast = await employee.GetFromJsonAsync<HolidayBalanceResult>(
            $"/api/users/{user.Id}/holiday-balances/forecast?date={date:yyyy-MM-dd}");

        // Assert: Vi får en prognose, men ingen nye bogføringer.
        Assert.NotNull(forecast);
        Assert.True(forecast.IncludesExpectedAccrual);
        Assert.True(forecast.WeeksOneToFiveHours > 0);
        Assert.Equal(monthsBefore, db.HolidayAccrualMonths.Count());
        Assert.Equal(daysBefore, db.HolidayAccrualDays.Count());
    }
    [Fact]
    public async Task EmployeeCannotReadAnotherEmployeesBalance()
    {
        // Arrange: Log ind som medarbejder.
        using var factory = new CustomWebApplicationFactory();
        factory.CreateHolidayTestData();
        using var employee = await Login(factory, "holiday@businessesbjerg.com");

        // Opret en anden medarbejder i testdatabasen.
        using var scope = factory.Services.CreateScope();
        var users = scope.ServiceProvider.GetRequiredService<UserService>();
        var other = users.Create(
            "other@businessesbjerg.com", "TestPassword123!", "Employee");

        var date = DateOnly.FromDateTime(DateTime.Today);

        // Act: Prøv at hente den anden medarbejders saldo.
        using var response = await employee.GetAsync(
            $"/api/users/{other.Id}/holiday-balances?date={date:yyyy-MM-dd}");

        // Assert: Adgangen skal afvises.
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    // Opret en klient, log ind, og kontrollér at login lykkes.
    private static async Task<HttpClient> Login(CustomWebApplicationFactory factory, string email)
    {
        var client = factory.CreateClient(new WebApplicationFactoryClientOptions
        {
            BaseAddress = new Uri("https://localhost"),
            AllowAutoRedirect = false
        });
        using var response = await client.PostAsJsonAsync("/api/auth/login",
            new { email, password = "TestPassword123!" });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return client;
    }

    // Kontrollér HTTP-svaret og læs ansøgningen. Normalt forventer vi 200 OK.
    private static async Task<HolidayRequest> ReadRequest(HttpResponseMessage response,
        HttpStatusCode expectedStatus = HttpStatusCode.OK)
    {
        Assert.Equal(expectedStatus, response.StatusCode);
        var request = await response.Content.ReadFromJsonAsync<HolidayRequest>();
        Assert.NotNull(request);
        return request;
    }
}
