using Grannbo.Domain.Apartments;
using Grannbo.Domain.Associations;
using Grannbo.Domain.Invitations;
using Grannbo.Domain.Users;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Grannbo.Infrastructure.Persistence.Configurations;

public sealed class InvitationConfiguration : IEntityTypeConfiguration<Invitation>
{
    public void Configure(EntityTypeBuilder<Invitation> builder)
    {
        builder.ToTable("Invitations", t =>
        {
            t.HasCheckConstraint("CK_Invitations_Role", """
                "Role" IN ('Resident', 'Board', 'Guest')
                """);
            t.HasCheckConstraint("CK_Invitations_CodeHash", """octet_length("CodeHash") = 32""");
            t.HasCheckConstraint(
                "CK_Invitations_Guest",
                """("Role" = 'Guest') = ("GuestFrom" IS NOT NULL AND "GuestTo" IS NOT NULL) AND ("GuestFrom" IS NULL OR "GuestFrom" <= "GuestTo")""");
        });
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).ValueGeneratedNever();
        builder.Property(x => x.AssociationId);
        builder.Property(x => x.ApartmentId);
        builder.Property(x => x.Role).HasConversion<string>();
        builder.Property(x => x.CodeHash);
        builder.Property(x => x.CreatedByUserId);
        builder.Property(x => x.CreatedAtUtc);
        builder.Property(x => x.ExpiresAtUtc);
        builder.Property(x => x.UsedAtUtc);
        builder.Property(x => x.UsedByUserId);
        builder.Property(x => x.RevokedAtUtc);
        builder.Property<DateOnly?>("_guestFrom").HasColumnName("GuestFrom");
        builder.Property<DateOnly?>("_guestTo").HasColumnName("GuestTo");
        builder.Ignore(x => x.GuestPeriod);
        builder.HasIndex(x => x.CodeHash).IsUnique();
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
            .HasForeignKey(x => new { x.CreatedByUserId, x.AssociationId })
            .HasPrincipalKey(u => new { u.Id, u.AssociationId })
            .OnDelete(DeleteBehavior.Restrict);
        builder.HasOne<User>()
            .WithMany()
            .HasForeignKey(x => new { x.UsedByUserId, x.AssociationId })
            .HasPrincipalKey(u => new { u.Id, u.AssociationId })
            .OnDelete(DeleteBehavior.Restrict);
    }
}
