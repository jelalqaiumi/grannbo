using Grannbo.Domain.Apartments;
using Grannbo.Domain.Associations;
using Grannbo.Domain.Bookings;
using Grannbo.Domain.Invitations;
using Grannbo.Domain.Resources;
using Grannbo.Domain.Subscriptions;
using Grannbo.Domain.Users;
using Microsoft.EntityFrameworkCore;

namespace Grannbo.Infrastructure.Persistence;

public sealed class GrannboDbContext(DbContextOptions<GrannboDbContext> options) : DbContext(options)
{
    public DbSet<Association> Associations => Set<Association>();

    public DbSet<Apartment> Apartments => Set<Apartment>();

    public DbSet<User> Users => Set<User>();

    public DbSet<Resource> Resources => Set<Resource>();

    public DbSet<ResourceImage> ResourceImages => Set<ResourceImage>();

    public DbSet<ResourceRule> ResourceRules => Set<ResourceRule>();

    public DbSet<Booking> Bookings => Set<Booking>();

    public DbSet<Subscription> Subscriptions => Set<Subscription>();

    public DbSet<Invitation> Invitations => Set<Invitation>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasPostgresExtension("btree_gist");
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(GrannboDbContext).Assembly);
    }
}
