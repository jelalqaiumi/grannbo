using Grannbo.Domain.Resources;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Grannbo.Infrastructure.Persistence.Configurations;

public sealed class ResourceRuleConfiguration : IEntityTypeConfiguration<ResourceRule>
{
    public void Configure(EntityTypeBuilder<ResourceRule> builder)
    {
        builder.ToTable("ResourceRules", t =>
        {
            t.HasCheckConstraint("CK_ResourceRules_Parameters", """jsonb_typeof("Parameters") = 'object'""");
            t.HasCheckConstraint("CK_ResourceRules_RuleType_Length", """char_length("RuleType") <= 500""");
        });
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).ValueGeneratedNever();
        builder.Property(x => x.ResourceId);
        builder.Property(x => x.RuleType).HasColumnType("text");
        builder.Property(x => x.Parameters).HasColumnType("jsonb");
        builder.Property(x => x.Position);
        builder.HasIndex(x => new { x.ResourceId, x.Position }).IsUnique();
    }
}
