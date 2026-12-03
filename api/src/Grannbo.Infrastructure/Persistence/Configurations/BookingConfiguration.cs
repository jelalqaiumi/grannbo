using Grannbo.Domain.Apartments;
using Grannbo.Domain.Associations;
using Grannbo.Domain.Bookings;
using Grannbo.Domain.Resources;
using Grannbo.Domain.Users;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Grannbo.Infrastructure.Persistence.Configurations;

public sealed class BookingConfiguration : IEntityTypeConfiguration<Booking>
{
    public void Configure(EntityTypeBuilder<Booking> builder)
    {
        builder.ToTable("Bookings", t =>
        {
            t.HasCheckConstraint("CK_Bookings_Status", """
                "Status" IN ('Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected')
                """);
            t.HasCheckConstraint("CK_Bookings_Period", """
                "EndUtc" > "StartUtc"
                """);
        });
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).ValueGeneratedNever();
        builder.Property(x => x.AssociationId);
        builder.Property(x => x.ResourceId);
        builder.Property(x => x.ApartmentId);
        builder.Property(x => x.CreatedByUserId);
        builder.Property(x => x.StartUtc);
        builder.Property(x => x.EndUtc);
        builder.Property(x => x.Status).HasConversion<string>();
        builder.Property(x => x.CreatedAtUtc);
        builder.Property(x => x.CancelledAtUtc);
        builder.HasIndex(x => new { x.AssociationId, x.ApartmentId, x.StartUtc });
        builder.HasIndex(x => new { x.ResourceId, x.StartUtc })
            .IsUnique()
            .HasFilter("""
                "Status" IN ('Pending', 'Confirmed', 'Completed')
                """)
            .HasDatabaseName(PostgresConstraints.SlotStartUnique);
        builder.HasOne<Association>()
            .WithMany()
            .HasForeignKey(x => x.AssociationId)
            .OnDelete(DeleteBehavior.Restrict);
        builder.HasOne<Resource>()
            .WithMany()
            .HasForeignKey(x => new { x.ResourceId, x.AssociationId })
            .HasPrincipalKey(r => new { r.Id, r.AssociationId })
            .OnDelete(DeleteBehavior.Restrict);
        builder.HasOne<Apartment>()
            .WithMany()
            .HasForeignKey(x => new { x.ApartmentId, x.AssociationId })
            .HasPrincipalKey(a => new { a.Id, a.AssociationId })
            .OnDelete(DeleteBehavior.Restrict);
        builder.HasOne<User>()
            .WithMany()
            .HasForeignKey(x => new { x.CreatedByUserId, x.AssociationId })
            .HasPrincipalKey(u => new { u.Id, u.AssociationId })
            .OnDelete(DeleteBehavior.Restrict);
    }
}
