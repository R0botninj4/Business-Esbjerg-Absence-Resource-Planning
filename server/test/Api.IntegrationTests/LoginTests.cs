using System.Net;
using Microsoft.AspNetCore.Mvc.Testing;
using System.Net.Http.Json;
using Microsoft.Extensions.DependencyInjection;
using Service;

namespace Api.IntegrationTests;

public class LoginTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient client;
    private readonly CustomWebApplicationFactory factory;

    public LoginTests(CustomWebApplicationFactory factory)
    {
        this.factory = factory;
        client = factory.CreateClient(new WebApplicationFactoryClientOptions
        {
            BaseAddress = new Uri("https://localhost"),
            AllowAutoRedirect = false
        });
    }

    [Fact]
    public async Task NotLoggedInCannotSeeProfile()
    {
        // Act: Hent profilen uden at logge ind.
        var response = await client.GetAsync("/api/auth/me");

        // Assert: API'et skal afvise os.
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }
    [Fact]
    public async Task UserCanLoginAndLogout()
    {
        // Arrange: Opret en bruger i testdatabasen.
        using var scope = factory.Services.CreateScope();
        var users = scope.ServiceProvider.GetRequiredService<UserService>();

        users.Create(
            "test@businessesbjerg.com",
            "TestPassword123!",
            "Employee");

        // Act: Log ind.
        var login = await client.PostAsJsonAsync("/api/auth/login", new
        {
            email = "test@businessesbjerg.com",
            password = "TestPassword123!"
        });

        // Assert: Login virker, og profilen kan hentes.
        Assert.Equal(HttpStatusCode.OK, login.StatusCode);

        var profile = await client.GetAsync("/api/auth/me");
        Assert.Equal(HttpStatusCode.OK, profile.StatusCode);

        // Act: Log ud.
        var logout = await client.PostAsync("/api/auth/logout", null);
        Assert.Equal(HttpStatusCode.NoContent, logout.StatusCode);

        // Assert: Profilen er beskyttet igen efter logout.
        var afterLogout = await client.GetAsync("/api/auth/me");
        Assert.Equal(HttpStatusCode.Unauthorized, afterLogout.StatusCode);
    }
    [Fact]
    public async Task EmployeeCannotUseOtherRoles()
    {
        // Arrange: Opret en medarbejder i testdatabasen.
        using var scope = factory.Services.CreateScope();
        var users = scope.ServiceProvider.GetRequiredService<UserService>();

        users.Create(
            "employee@businessesbjerg.com",
            "TestPassword123!",
            "Employee");

        var login = await client.PostAsJsonAsync("/api/auth/login", new
        {
            email = "employee@businessesbjerg.com",
            password = "TestPassword123!"
        });

        Assert.Equal(HttpStatusCode.OK, login.StatusCode);

        // Act: Prøv at åbne admin- og accounting-funktioner.
        var admin = await client.GetAsync("/api/users");
        var accounting = await client.GetAsync("/api/holiday-requests/review");

        // Assert: Medarbejderen mangler rettigheder til begge.
        Assert.Equal(HttpStatusCode.Forbidden, admin.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, accounting.StatusCode);
    }
}