using Infra;
using LinqToDB;

namespace Api.IntegrationTests;

public class MigrationTests
{
    [Fact]
    public void UpgradeKeepsExistingUsers()
    {
        // Arrange: Opret en testdatabase med den første migration.
        using var database = new TestDatabase();
        var options = new DataOptions().UsePostgreSQL(database.ConnectionString);
        using var db = new MyDatabaseConnection(
            new DataOptions<MyDatabaseConnection>(options));

        DatabaseMigrator.Migrate(db, "001_initial_schema");

        var oldUser = new User
        {
            Id = Guid.NewGuid(),
            Email = "old@businessesbjerg.com",
            PasswordHash = "test-hash",
            Role = "Employee"
        };

        db.Insert(oldUser);

        // Act: Opgrader, og kontrollér at opgraderingen kan køres igen.
        DatabaseMigrator.Migrate(db);
        DatabaseMigrator.Migrate(db);

        // Assert: Brugeren findes stadig med samme oplysninger.
        var saved = db.Users.Single(user => user.Id == oldUser.Id);
        Assert.Equal(oldUser.Email, saved.Email);
        Assert.Equal(oldUser.PasswordHash, saved.PasswordHash);

        // De nye tabeller og kolonner skal også kunne læses.
        Assert.Empty(db.HolidayRequests.ToArray());
        Assert.Empty(db.HolidayTransfers.ToArray());
    }
}