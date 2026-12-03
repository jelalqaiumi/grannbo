using Grannbo.Domain.Resources;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Grannbo.Infrastructure.Persistence.Configurations;

public sealed class ResourceImageConfiguration : IEntityTypeConfiguration<ResourceImage>
{
    public void Configure(EntityTypeBuilder<ResourceImage> builder)
    {
        builder.ToTable("ResourceImages", t =>
        {
            t.HasCheckConstraint("CK_ResourceImages_Size", """
                "Width" >= 1 AND "Height" >= 1
                """);
            t.HasCheckConstraint("CK_ResourceImages_Url_Length", """char_length("Url") <= 20480""");
            t.HasCheckConstraint("CK_ResourceImages_AltText_Length", """char_length("AltText") <= 3000""");
        });
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).ValueGeneratedNever();
        builder.Property(x => x.ResourceId);
        builder.Property(x => x.Url).HasColumnType("text");
        builder.Property(x => x.AltText).HasColumnType("text");
        builder.Property(x => x.Width);
        builder.Property(x => x.Height);
        builder.Property(x => x.ContentType).HasMaxLength(100);
        builder.Property(x => x.Position);
        builder.HasIndex(x => new { x.ResourceId, x.Position }).IsUnique();
    }
}
