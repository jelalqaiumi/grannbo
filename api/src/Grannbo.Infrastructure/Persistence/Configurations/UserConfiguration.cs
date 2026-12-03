using Grannbo.Domain.Apartments;
using Grannbo.Domain.Associations;
using Grannbo.Domain.Users;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Grannbo.Infrastructure.Persistence.Configurations;

public sealed class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.ToTable("Users", t =>
        {
            t.HasCheckConstraint(
                "CK_Users_Guest",
                """("Role" = 'Guest') = ("GuestFrom" IS NOT NULL AND "GuestTo" IS NOT NULL AND "InvitedByUserId" IS NOT NULL) AND ("GuestFrom" IS NULL OR "GuestFrom" <= "GuestTo")""");
            t.HasCheckConstraint("CK_Users_Role", """
                "Role" IN ('Resident', 'Board', 'Guest')
                """);
            t.HasCheckConstraint("CK_Users_DisplayName_Length", """char_length("DisplayName") <= 1000""");
        });
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).ValueGeneratedNever();
        builder.Property(x => x.AssociationId);
        builder.Property(x => x.ApartmentId);
        builder.Property(x => x.DisplayName).HasColumnType("text");
        builder.Property(x => x.Role).HasConversion<string>();
        builder.Property<DateOnly?>("_guestFrom").HasColumnName("GuestFrom");
        builder.Property<DateOnly?>("_guestTo").HasColumnName("GuestTo");
        builder.Ignore(x => x.GuestPeriod);
        builder.Property(x => x.InvitedByUserId);
        builder.HasAlternateKey(x => new { x.Id, x.AssociationId });
        builder.HasOne<Association>()
            .WithMany()
            .HasForeignKey(x => x.AssociationId)
            .OnDelete(DeleteBehavior.Restrict);
        builder.HasOne<Apartment>()
            .WithMany()
            .HasForeignKey(x => new { x.ApartmentId, x.AssociationId })
            .HasPrincipalKey(a => new { a.Id, a.AssociationId })
            .OnDelete(DeleteBehavior.Restrict);
        builder.HasOne<User>()
            .WithMany()
            .HasForeignKey(x => new { x.InvitedByUserId, x.AssociationId })
            .HasPrincipalKey(u => new { u.Id, u.AssociationId })
            .OnDelete(DeleteBehavior.Restrict);
    }
}
