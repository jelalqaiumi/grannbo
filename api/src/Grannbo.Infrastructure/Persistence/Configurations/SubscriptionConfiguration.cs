using Grannbo.Domain.Associations;
using Grannbo.Domain.Subscriptions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Grannbo.Infrastructure.Persistence.Configurations;

public sealed class SubscriptionConfiguration : IEntityTypeConfiguration<Subscription>
{
    public void Configure(EntityTypeBuilder<Subscription> builder)
    {
        builder.ToTable("Subscriptions", t => t.HasCheckConstraint("CK_Subscriptions_Status", """
            "Status" IN ('Trial', 'Active', 'PastDue', 'Cancelled', 'Expired')
            """));
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).ValueGeneratedNever();
        builder.Property(x => x.AssociationId);
        builder.Property(x => x.Status).HasConversion<string>();
        builder.Property(x => x.PlanCode).HasMaxLength(50);
        builder.Property(x => x.StartedAtUtc);
        builder.Property(x => x.TrialEndsAtUtc);
        builder.Property(x => x.CurrentPeriodEndsAtUtc);
        builder.Property(x => x.CancelledAtUtc);
        builder.HasIndex(x => x.AssociationId).IsUnique();
        builder.HasOne<Association>()
            .WithMany()
            .HasForeignKey(x => x.AssociationId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
