using System.Diagnostics;
using System.Globalization;
using System.Net;
using Docker.DotNet;
using DotNet.Testcontainers.Builders;
using DotNet.Testcontainers.Containers;
using Grannbo.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Testcontainers.PostgreSql;
using Xunit;

namespace Grannbo.Api.Tests.Database;

// En PostgreSQL-container per testsamling "Postgres" (14.10). Mallen grannbo_template migreras en gång,
// och varje test får en egen databas som kopia av mallen.
public sealed class PostgresFixture : IAsyncLifetime
{
    private const string DefaultImage = "postgres:17-alpine";
    private const string TemplateDatabase = "grannbo_template";

    private readonly string _image;
    private readonly TimeSpan _startLimit;
    private readonly string? _entrypoint;
    private PostgreSqlContainer? _container;

    public PostgresFixture()
        : this(ImageFromEnvironment())
    {
    }

    internal PostgresFixture(string image)
        : this(image, TestTimeouts.ContainerStart)
    {
    }

    internal PostgresFixture(string image, TimeSpan startLimit, string? entrypoint = null)
    {
        _image = image;
        _startLimit = startLimit;
        _entrypoint = entrypoint;
    }

    public async ValueTask InitializeAsync()
    {
        var container = await StartContainerAsync();
        _container = container;
        await MigrateTemplateAsync(container);
    }

    public async ValueTask DisposeAsync()
    {
        if (_container is not null)
        {
            await _container.DisposeAsync();
        }
    }

    public async Task<TestDatabase> CreateDatabaseAsync(CancellationToken ct)
    {
        var container = _container!;
        var name = "t_" + Guid.NewGuid().ToString("N");
        await using (var connection = new NpgsqlConnection(container.GetConnectionString()))
        {
            await connection.OpenAsync(ct);
            await using var command = new NpgsqlCommand($"CREATE DATABASE \"{name}\" TEMPLATE {TemplateDatabase}", connection);
            await command.ExecuteNonQueryAsync(ct);
        }

        return new TestDatabase(container.GetConnectionString(), name);
    }

    internal static PostgresFixtureException DockerUnavailable(Exception inner) =>
        new("Docker nås inte. Starta Docker Desktop och kör testerna igen.", inner);

    internal static bool IsMissingImage(Exception ex) =>
        ex is DockerApiException d && d.GetType() == typeof(DockerApiException) && d.StatusCode == HttpStatusCode.NotFound;

    internal static PostgresFixtureException MissingImage(string image, DockerApiException ex) =>
        new("PostgreSQL-avbildningen " + image + " kunde inte hämtas. Docker: " + ex.Message, ex);

    internal static bool IsStartTimeout(Exception ex, CancellationToken limit) =>
        (ex is OperationCanceledException && limit.IsCancellationRequested) || ex is TimeoutException;

    internal static bool IsContainerNotRunning(Exception ex) =>
        ex.GetType() == typeof(ContainerNotRunningException);

    internal static bool IsStartFailure(Exception ex, CancellationToken limit) =>
        IsStartTimeout(ex, limit) || IsContainerNotRunning(ex);

    internal static PostgresFixtureException ChooseStartFailure(bool containerNotRunning, long? exitCode, TimeSpan elapsed, string logs, Exception inner) =>
        containerNotRunning || exitCode is not null
            ? ExitedBeforeReady(exitCode?.ToString(CultureInfo.InvariantCulture) ?? "okänd", logs, inner)
            : StartTimedOut(elapsed, logs, inner);

    internal static PostgresFixtureException StartTimedOut(TimeSpan elapsed, string logs, Exception inner) =>
        new("PostgreSQL-containern startade inte inom " + (int)elapsed.TotalSeconds + " s. Exitkod: okänd. Loggar:" + logs, inner);

    internal static PostgresFixtureException ExitedBeforeReady(string exitCode, string logs, Exception inner) =>
        new("PostgreSQL-containern avslutades innan den var redo. Exitkod: " + exitCode + ". Loggar:" + logs, inner);

    internal static PostgresFixtureException MigrationFailed(Exception inner) =>
        new("Migreringen av testdatabasen misslyckades.", inner);

    private static string ImageFromEnvironment()
    {
        var image = Environment.GetEnvironmentVariable("GRANNBO_TEST_POSTGRES_IMAGE");
        return string.IsNullOrWhiteSpace(image) ? DefaultImage : image;
    }

    private async Task<PostgreSqlContainer> StartContainerAsync()
    {
        using var limit = new CancellationTokenSource(_startLimit);
        var stopwatch = Stopwatch.StartNew();
        PostgreSqlContainer? container = null;
        try
        {
            var builder = new PostgreSqlBuilder(_image);
            if (_entrypoint is not null)
            {
                builder = builder.WithEntrypoint(_entrypoint);
            }

            container = builder.Build();
            await container.StartAsync(limit.Token);
            return container;
        }
        catch (DockerUnavailableException ex)
        {
            throw DockerUnavailable(ex);
        }
        catch (DockerApiException ex) when (IsMissingImage(ex))
        {
            throw MissingImage(_image, ex);
        }
        catch (Exception ex) when (IsStartFailure(ex, limit.Token))
        {
            var elapsed = stopwatch.Elapsed;
            var failure = await DescribeFailedStartAsync(container!, elapsed, ex);
            await container!.DisposeAsync();
            throw failure;
        }
    }

    private static async Task<PostgresFixtureException> DescribeFailedStartAsync(PostgreSqlContainer container, TimeSpan elapsed, Exception ex)
    {
        using var read = new CancellationTokenSource(TestTimeouts.ExitCodeRead);
        long? exitCode;
        try
        {
            exitCode = await container.GetExitCodeAsync(read.Token);
        }
        catch (Exception)
        {
            exitCode = null;
        }

        string logs;
        try
        {
            logs = (await container.GetLogsAsync(ct: read.Token)).Stderr;
        }
        catch (Exception)
        {
            logs = string.Empty;
        }

        return ChooseStartFailure(IsContainerNotRunning(ex), exitCode, elapsed, logs, ex);
    }

    private static async Task MigrateTemplateAsync(PostgreSqlContainer container)
    {
        using var limit = new CancellationTokenSource(TestTimeouts.Migration);
        try
        {
            await using (var connection = new NpgsqlConnection(container.GetConnectionString()))
            {
                await connection.OpenAsync(limit.Token);
                await using var command = new NpgsqlCommand($"CREATE DATABASE {TemplateDatabase}", connection);
                await command.ExecuteNonQueryAsync(limit.Token);
            }

            var options = new DbContextOptionsBuilder<GrannboDbContext>()
                .UseNpgsql(WithDatabase(container.GetConnectionString(), TemplateDatabase))
                .Options;
            await using (var db = new GrannboDbContext(options))
            {
                await db.Database.MigrateAsync(limit.Token);
            }

            NpgsqlConnection.ClearAllPools();
        }
        catch (Exception ex)
        {
            throw MigrationFailed(ex);
        }
    }

    internal static string WithDatabase(string connectionString, string database) =>
        new NpgsqlConnectionStringBuilder(connectionString) { Database = database }.ConnectionString;
}

public sealed class PostgresFixtureException(string message, Exception inner) : Exception(message, inner);
