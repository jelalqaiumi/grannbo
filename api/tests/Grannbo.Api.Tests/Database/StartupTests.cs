using System.Diagnostics;
using Xunit;

namespace Grannbo.Api.Tests.Database;

// Fel vid uppstart (14.3, "Hur migrationen körs", 14.8): API:t skriver DatabaseStartupException:s text till stderr
// och avslutas med 1. Provas med API:ts egen process, eftersom WebApplicationFactory inte ser undantaget när
// Program.cs fångar det runt app.Run().
public sealed class StartupTests
{
    private const string Unreachable = "Host=127.0.0.1;Port=1;Database=grannbo;Username=grannbo;Password=x;Timeout=3";

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public async Task Missing_connection_string_stops_the_start(string connectionString)
    {
        var (exitCode, stderr, _) = await RunApiAsync(connectionString, "false");

        Assert.Equal(1, exitCode);
        Assert.Equal(
            "Anslutningssträngen ConnectionStrings:Grannbo saknas. Sätt miljövariabeln ConnectionStrings__Grannbo, eller starta API:t med docker compose up.",
            stderr.TrimEnd());
    }

    [Fact]
    public async Task Unreachable_database_stops_the_start_within_the_request_timeout()
    {
        var (exitCode, stderr, elapsed) = await RunApiAsync(Unreachable, "true");

        Assert.Equal(1, exitCode);
        Assert.Equal(
            "Databasen kunde inte nås vid start. Kontrollera att PostgreSQL körs (docker compose up -d db) och att ConnectionStrings:Grannbo stämmer.",
            stderr.TrimEnd());
        Assert.True(elapsed < TestTimeouts.Request, $"Starten tog {elapsed}.");
    }

    private static async Task<(int ExitCode, string Stderr, TimeSpan Elapsed)> RunApiAsync(string connectionString, string migrate)
    {
        var start = new ProcessStartInfo(Path.Combine(AppContext.BaseDirectory, OperatingSystem.IsWindows() ? "Grannbo.Api.exe" : "Grannbo.Api"))
        {
            RedirectStandardError = true,
            RedirectStandardOutput = true,
            UseShellExecute = false,
            WorkingDirectory = AppContext.BaseDirectory,
        };
        start.Environment["ASPNETCORE_ENVIRONMENT"] = "Testing";
        start.Environment["ASPNETCORE_URLS"] = "http://127.0.0.1:0";
        start.Environment["ConnectionStrings__Grannbo"] = connectionString;
        start.Environment["Grannbo__Database__MigrateOnStartup"] = migrate;

        var stopwatch = Stopwatch.StartNew();
        using var process = Process.Start(start) ?? throw new InvalidOperationException("API:ts process startade inte.");
        var stdout = process.StandardOutput.ReadToEndAsync(TestContext.Current.CancellationToken);
        var stderr = process.StandardError.ReadToEndAsync(TestContext.Current.CancellationToken);
        using var limit = new CancellationTokenSource(TestTimeouts.Request);
        try
        {
            await process.WaitForExitAsync(limit.Token);
        }
        catch (OperationCanceledException)
        {
            process.Kill(entireProcessTree: true);
            Assert.Fail($"API:t avslutades inte inom {TestTimeouts.Request}. Stderr: {await stderr}");
        }

        await stdout;
        return (process.ExitCode, await stderr, stopwatch.Elapsed);
    }
}
