using Grannbo.Api.Tests.Database;
using Grannbo.Infrastructure;
using Grannbo.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Xunit;

namespace Grannbo.Api.Tests.Infrastructure.Persistence;

[Collection("Postgres")]
public sealed class DatabaseInitializerTests(PostgresFixture fixture)
{
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    private const string Unreachable = "Host=127.0.0.1;Port=1;Database=grannbo;Username=grannbo;Password=x;Timeout=3";

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("  ")]
    public async Task Missing_connection_string_throws_before_anything_else(string? connectionString)
    {
        var initializer = Create(connectionString, "true");

        var ex = await Assert.ThrowsAsync<DatabaseStartupException>(() => initializer.StartAsync(Ct));

        Assert.Equal(
            "Anslutningssträngen ConnectionStrings:Grannbo saknas. Sätt miljövariabeln ConnectionStrings__Grannbo, eller starta API:t med docker compose up.",
            ex.Message);
        Assert.Null(ex.InnerException);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("false")]
    public async Task Without_MigrateOnStartup_nothing_connects(string? migrate)
    {
        var initializer = Create(Unreachable, migrate);

        await initializer.StartAsync(Ct);
        await initializer.StopAsync(Ct);
    }

    [Fact]
    public async Task Unreachable_database_gives_the_swedish_text_with_the_original_as_inner_exception()
    {
        var initializer = Create(Unreachable, "true");

        var ex = await Assert.ThrowsAsync<DatabaseStartupException>(() => initializer.StartAsync(Ct));

        Assert.Equal(
            "Databasen kunde inte nås vid start. Kontrollera att PostgreSQL körs (docker compose up -d db) och att ConnectionStrings:Grannbo stämmer.",
            ex.Message);
        Assert.IsAssignableFrom<NpgsqlException>(ex.InnerException);
    }

    [Fact]
    public async Task MigrateOnStartup_migrates_an_empty_database()
    {
        await using var template = await fixture.CreateDatabaseAsync(Ct);
        var name = "e_" + Guid.NewGuid().ToString("N");
        await using (var connection = new NpgsqlConnection(PostgresFixture.WithDatabase(template.ConnectionString, "postgres")))
        {
            await connection.OpenAsync(Ct);
            await using var command = new NpgsqlCommand($"CREATE DATABASE \"{name}\"", connection);
            await command.ExecuteNonQueryAsync(Ct);
        }

        await using var empty = new TestDatabase(PostgresFixture.WithDatabase(template.ConnectionString, "postgres"), name);
        await using (var before = empty.CreateContext())
        {
            Assert.Empty(await before.Database.GetAppliedMigrationsAsync(Ct));
        }

        await Create(empty.ConnectionString, "true").StartAsync(Ct);

        await using var after = empty.CreateContext();
        Assert.Single(await after.Database.GetAppliedMigrationsAsync(Ct));
        Assert.Empty(await after.Database.GetPendingMigrationsAsync(Ct));
        NpgsqlConnection.ClearAllPools();
    }

    private static DatabaseInitializer Create(string? connectionString, string? migrate)
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["ConnectionStrings:Grannbo"] = connectionString,
                ["Grannbo:Database:MigrateOnStartup"] = migrate,
            })
            .Build();
        var services = new ServiceCollection();
        services.AddSingleton<IConfiguration>(configuration);
        services.AddGrannboInfrastructure();
        var provider = services.BuildServiceProvider();
        return new DatabaseInitializer(provider, configuration);
    }
}
