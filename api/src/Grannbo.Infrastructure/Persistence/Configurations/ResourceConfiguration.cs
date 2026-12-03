using Grannbo.Domain.Associations;
using Grannbo.Domain.Resources;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Grannbo.Infrastructure.Persistence.Configurations;

public sealed class ResourceConfiguration : IEntityTypeConfiguration<Resource>
{
    public void Configure(EntityTypeBuilder<Resource> builder)
    {
        builder.ToTable("Resources", t =>
        {
            t.HasCheckConstraint("CK_Resources_Type", """
                "Type" IN ('Laundry', 'Sauna', 'PartyRoom')
                """);
            t.HasCheckConstraint("CK_Resources_Capacity", """
                "Capacity" >= 1
                """);
            t.HasCheckConstraint("CK_Resources_Name_Length", """char_length("Name") <= 1000""");
            t.HasCheckConstraint("CK_Resources_Description_Length", """char_length("Description") <= 20000""");
            t.HasCheckConstraint("CK_Resources_OpeningHours_Length", """char_length("OpeningHours") <= 2000""");
        });
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).ValueGeneratedNever();
        builder.Property(x => x.AssociationId);
        builder.Property(x => x.Type).HasConversion<string>();
        builder.Property(x => x.Name).HasColumnType("text");
        builder.Property(x => x.Description).HasColumnType("text");
        builder.Property(x => x.Capacity);
        builder.Property(x => x.OpeningHours).HasColumnType("text");
        builder.HasAlternateKey(x => new { x.Id, x.AssociationId });
        builder.HasOne<Association>()
            .WithMany()
            .HasForeignKey(x => x.AssociationId)
            .OnDelete(DeleteBehavior.Restrict);
        builder.HasMany(x => x.Images)
            .WithOne()
            .HasForeignKey(i => i.ResourceId)
            .OnDelete(DeleteBehavior.Cascade);
        builder.Navigation(x => x.Images).UsePropertyAccessMode(PropertyAccessMode.Field);
        builder.HasMany(x => x.Rules)
            .WithOne()
            .HasForeignKey(r => r.ResourceId)
            .OnDelete(DeleteBehavior.Cascade);
        builder.Navigation(x => x.Rules).UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}
