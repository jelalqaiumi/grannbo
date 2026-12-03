using Grannbo.Infrastructure;
using Grannbo.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Xunit;

namespace Grannbo.Api.Tests.Infrastructure;

public sealed class DependencyInjectionTests
{
    private const string ConnectionString = "Host=127.0.0.1;Port=1;Database=di_test;Username=di;Password=x";

    [Fact]
    public void Registers_the_context_with_Npgsql_and_the_configured_connection_string()
    {
        using var provider = Build(ConnectionString);
        using var scope = provider.CreateScope();

        var db = scope.ServiceProvider.GetRequiredService<GrannboDbContext>();

        Assert.Equal("Npgsql.EntityFrameworkCore.PostgreSQL", db.Database.ProviderName);
        Assert.Equal(ConnectionString, db.Database.GetConnectionString());
    }

    [Fact]
    public void Registers_the_database_initializer_as_a_hosted_service()
    {
        using var provider = Build(ConnectionString);

        var hosted = provider.GetServices<IHostedService>().ToArray();

        Assert.IsType<DatabaseInitializer>(Assert.Single(hosted));
    }

    [Fact]
    public void Returns_the_same_collection()
    {
        var services = new ServiceCollection();

        Assert.Same(services, services.AddGrannboInfrastructure());
    }

    private static ServiceProvider Build(string connectionString)
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?> { ["ConnectionStrings:Grannbo"] = connectionString })
            .Build();
        var services = new ServiceCollection();
        services.AddSingleton<IConfiguration>(configuration);
        services.AddGrannboInfrastructure();
        return services.BuildServiceProvider();
    }
}
