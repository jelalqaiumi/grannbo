using Grannbo.Domain.Apartments;
using Grannbo.Domain.Associations;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Grannbo.Infrastructure.Persistence.Configurations;

public sealed class ApartmentConfiguration : IEntityTypeConfiguration<Apartment>
{
    public void Configure(EntityTypeBuilder<Apartment> builder)
    {
        builder.ToTable("Apartments", t => t.HasCheckConstraint("CK_Apartments_Number_Length", """char_length("Number") <= 200"""));
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).ValueGeneratedNever();
        builder.Property(x => x.AssociationId);
        builder.Property(x => x.Number).HasColumnType("text");
        builder.HasAlternateKey(x => new { x.Id, x.AssociationId });
        builder.HasIndex(x => new { x.AssociationId, x.Number }).IsUnique();
        builder.HasOne<Association>()
            .WithMany()
            .HasForeignKey(x => x.AssociationId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
