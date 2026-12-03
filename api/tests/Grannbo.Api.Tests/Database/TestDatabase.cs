using Grannbo.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Grannbo.Api.Tests.Database;

// En egen databas per test, kopierad från mallen; tas bort i DisposeAsync.
public sealed class TestDatabase : IAsyncDisposable
{
    private readonly string _serverConnectionString;
    private readonly string _name;

    internal TestDatabase(string serverConnectionString, string name)
    {
        _serverConnectionString = serverConnectionString;
        _name = name;
        ConnectionString = PostgresFixture.WithDatabase(serverConnectionString, name);
    }

    public string ConnectionString { get; }

    public GrannboDbContext CreateContext() =>
        new(new DbContextOptionsBuilder<GrannboDbContext>().UseNpgsql(ConnectionString).Options);

    public async ValueTask DisposeAsync()
    {
        await using var connection = new NpgsqlConnection(_serverConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand($"DROP DATABASE \"{_name}\" WITH (FORCE)", connection);
        await command.ExecuteNonQueryAsync();
    }
}
