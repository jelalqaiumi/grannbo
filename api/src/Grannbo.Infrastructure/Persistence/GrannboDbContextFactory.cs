using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Grannbo.Infrastructure.Persistence;

// Bara för dotnet-ef (K33, K34); verktygen ansluter inte vid migrations add och has-pending-model-changes.
public sealed class GrannboDbContextFactory : IDesignTimeDbContextFactory<GrannboDbContext>
{
    public GrannboDbContext CreateDbContext(string[] args) =>
        new(new DbContextOptionsBuilder<GrannboDbContext>()
            .UseNpgsql("Host=localhost;Database=grannbo_design;Username=design;Password=design")
            .Options);
}
