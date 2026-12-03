using Grannbo.Domain.Associations;
using Grannbo.Domain.Users;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Grannbo.Infrastructure.Persistence.Configurations;

public sealed class AssociationConfiguration : IEntityTypeConfiguration<Association>
{
    public void Configure(EntityTypeBuilder<Association> builder)
    {
        builder.ToTable("Associations", t =>
        {
            t.HasCheckConstraint("CK_Associations_Demo", """NOT "IsDemo" OR "OrganizationNumber" IS NULL""");
            t.HasCheckConstraint("CK_Associations_Name_Length", """char_length("Name") <= 2000""");
        });
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).ValueGeneratedNever();
        builder.Property(x => x.Name).HasColumnType("text");
        builder.Property(x => x.IsDemo);
        builder.Property(x => x.OrganizationNumber).HasMaxLength(11);
        builder.Property(x => x.CreatedAtUtc);
        builder.Property(x => x.RegisteredByUserId);
        builder.Property(x => x.VerifiedAtUtc);
        builder.HasIndex(x => x.OrganizationNumber)
            .IsUnique()
            .HasFilter("""
                "OrganizationNumber" IS NOT NULL
                """);
        builder.HasOne<User>()
            .WithMany()
            .HasForeignKey(x => new { x.RegisteredByUserId, x.Id })
            .HasPrincipalKey(u => new { u.Id, u.AssociationId })
            .OnDelete(DeleteBehavior.Restrict);
    }
}
