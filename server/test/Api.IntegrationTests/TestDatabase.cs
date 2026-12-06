using Npgsql;

namespace Api.IntegrationTests;

public class TestDatabase : IDisposable
{
    private const string AdminConnection =
        "Host=localhost;Port=5432;Database=postgres;Username=postgres;Password=postgres";

    private readonly string databaseName =
        "holiday_test_" + Guid.NewGuid().ToString("N");

    public string ConnectionString { get; }

    public TestDatabase()
    {
        ConnectionString =
            $"Host=localhost;Port=5432;Database={databaseName};Username=postgres;Password=postgres";

        using var connection = new NpgsqlConnection(AdminConnection);
        connection.Open();

        using var command = new NpgsqlCommand(
            $"CREATE DATABASE {databaseName}", connection);

        command.ExecuteNonQuery();
    }

    public void Dispose()
    {
        using var connection = new NpgsqlConnection(AdminConnection);
        connection.Open();

        using var command = new NpgsqlCommand(
            $"DROP DATABASE IF EXISTS {databaseName} WITH (FORCE)", connection);

        command.ExecuteNonQuery();
    }
}