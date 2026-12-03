using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;

namespace Grannbo.Api.Tests;

public sealed class GrannboApiFactory : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.UseSetting("ConnectionStrings:Grannbo", "Host=127.0.0.1;Port=1;Database=grannbo;Username=grannbo;Password=x;Timeout=3");
        builder.UseSetting("Grannbo:Database:MigrateOnStartup", "false");
        builder.ConfigureServices(services =>
            services.AddTransient<IStartupFilter, ThrowingEndpointStartupFilter>());
    }

    private sealed class ThrowingEndpointStartupFilter : IStartupFilter
    {
        public Action<IApplicationBuilder> Configure(Action<IApplicationBuilder> next) => app =>
        {
            next(app);
            app.Map("/__test/throw", b => b.Run(_ => throw new InvalidOperationException("testundantag-hemligt")));
        };
    }
}
