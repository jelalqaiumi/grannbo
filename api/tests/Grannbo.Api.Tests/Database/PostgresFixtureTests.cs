using System.Net;
using Docker.DotNet;
using Xunit;

namespace Grannbo.Api.Tests.Database;

// Fixturens feltabell (14.10, D166, D169, D170). Hjälparna prövas utan Docker och nät; valet mellan raderna
// prövas med två test som kräver Docker och postgres:17-alpine och ryuk lokalt, men inget nät.
// I samlingen Postgres, så att ingen container startas samtidigt som en annan och ryuk startas en gång (D171).
[Collection("Postgres")]
public sealed class PostgresFixtureTests
{
    private const string StartTimedOutPrefix = "PostgreSQL-containern startade inte inom ";

    [Fact]
    public void IsMissingImage_is_true_only_for_DockerApiException_with_NotFound()
    {
        Assert.True(PostgresFixture.IsMissingImage(new DockerApiException(HttpStatusCode.NotFound, "x")));
        Assert.False(PostgresFixture.IsMissingImage(new DockerApiException(HttpStatusCode.Conflict, "x")));
        Assert.False(PostgresFixture.IsMissingImage(new DockerApiException(HttpStatusCode.InternalServerError, "x")));
        Assert.False(PostgresFixture.IsMissingImage(new InvalidOperationException("x")));
    }

    [Fact]
    public void IsMissingImage_is_false_for_every_subclass_with_NotFound()
    {
        Exception[] subclasses =
        [
            new DockerContainerNotFoundException(HttpStatusCode.NotFound, "x"),
            new DockerImageNotFoundException(HttpStatusCode.NotFound, "x"),
            new DockerNetworkNotFoundException(HttpStatusCode.NotFound, "x"),
            new DockerPluginNotFoundException(HttpStatusCode.NotFound, "x"),
            new DockerSwarmNodeAlreadyParticipatingException(HttpStatusCode.NotFound, "x"),
            new DockerSwarmNodeNotParticipatingException(HttpStatusCode.NotFound, "x"),
        ];

        Assert.All(subclasses, ex => Assert.False(PostgresFixture.IsMissingImage(ex)));
    }

    [Fact]
    public void MissingImage_names_the_image_and_keeps_Dockers_message()
    {
        var inner = new DockerApiException(HttpStatusCode.NotFound, "svar-x");

        var ex = PostgresFixture.MissingImage("grannbo/finns-inte:0", inner);

        Assert.Equal("PostgreSQL-avbildningen grannbo/finns-inte:0 kunde inte hämtas. Docker: " + inner.Message, ex.Message);
        Assert.Same(inner, ex.InnerException);
    }

    [Fact]
    public void DockerUnavailable_tells_the_user_to_start_Docker()
    {
        var inner = new InvalidOperationException("x");

        var ex = PostgresFixture.DockerUnavailable(inner);

        Assert.Equal("Docker nås inte. Starta Docker Desktop och kör testerna igen.", ex.Message);
        Assert.Same(inner, ex.InnerException);
    }

    [Fact]
    public void IsStartTimeout_is_true_for_the_fixtures_cancelled_token_or_a_TimeoutException()
    {
        using var cancelled = new CancellationTokenSource();
        cancelled.Cancel();

        Assert.True(PostgresFixture.IsStartTimeout(new OperationCanceledException(), cancelled.Token));
        Assert.False(PostgresFixture.IsStartTimeout(new OperationCanceledException(), CancellationToken.None));
        Assert.True(PostgresFixture.IsStartTimeout(new TimeoutException(), CancellationToken.None));
        Assert.False(PostgresFixture.IsStartTimeout(new InvalidOperationException("x"), cancelled.Token));
    }

    [Fact]
    public void StartTimedOut_gives_whole_seconds_and_keeps_the_inner_exception()
    {
        var inner = new TimeoutException();

        var ex = PostgresFixture.StartTimedOut(TimeSpan.FromSeconds(120.9), "L1", inner);

        Assert.Equal("PostgreSQL-containern startade inte inom 120 s. Exitkod: okänd. Loggar:L1", ex.Message);
        Assert.Same(inner, ex.InnerException);
    }

    [Fact]
    public void ExitedBeforeReady_gives_the_exit_code_and_keeps_the_inner_exception()
    {
        var inner = new TimeoutException();

        var ex = PostgresFixture.ExitedBeforeReady("1", "L2", inner);

        Assert.Equal("PostgreSQL-containern avslutades innan den var redo. Exitkod: 1. Loggar:L2", ex.Message);
        Assert.Same(inner, ex.InnerException);
    }

    [Fact]
    public void MigrationFailed_keeps_the_inner_exception()
    {
        var inner = new InvalidOperationException("x");

        var ex = PostgresFixture.MigrationFailed(inner);

        Assert.Equal("Migreringen av testdatabasen misslyckades.", ex.Message);
        Assert.Same(inner, ex.InnerException);
    }

    [Fact]
    public async Task Start_timeout_gives_StartTimedOut()
    {
        var fixture = new PostgresFixture("postgres:17-alpine", TimeSpan.FromMilliseconds(1));

        var ex = await Assert.ThrowsAsync<PostgresFixtureException>(async () => await fixture.InitializeAsync());

        Assert.StartsWith(StartTimedOutPrefix, ex.Message, StringComparison.Ordinal);
        Assert.Contains(" s. Exitkod: okänd. Loggar:", ex.Message, StringComparison.Ordinal);
        Assert.IsAssignableFrom<OperationCanceledException>(ex.InnerException);
    }

    [Fact]
    public async Task Dead_container_gives_ExitedBeforeReady()
    {
        var fixture = new PostgresFixture("postgres:17-alpine", TimeSpan.FromSeconds(10), "false");
        using var cancelled = new CancellationTokenSource();
        cancelled.Cancel();

        var ex = await Assert.ThrowsAsync<PostgresFixtureException>(async () => await fixture.InitializeAsync());

        Assert.StartsWith("PostgreSQL-containern avslutades innan den var redo. Exitkod: 1. Loggar:", ex.Message, StringComparison.Ordinal);
        Assert.True(PostgresFixture.IsStartTimeout(ex.InnerException!, cancelled.Token));
    }
}
