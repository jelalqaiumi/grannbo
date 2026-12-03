using Grannbo.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Grannbo.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddGrannboInfrastructure(this IServiceCollection services)
    {
        services.AddDbContext<GrannboDbContext>((sp, options) =>
            options.UseNpgsql(sp.GetRequiredService<IConfiguration>().GetConnectionString("Grannbo")));
        services.AddHostedService<DatabaseInitializer>();
        return services;
    }
}
