using Grannbo.Domain.Associations;
using Grannbo.Domain.Subscriptions;
using Grannbo.UnitTests.Shared;
using Xunit;

namespace Grannbo.UnitTests.Subscriptions;

public sealed class AssociationAccessTests
{
    private static readonly Guid AssociationId = Guid.Parse("a9000000-0000-4000-8000-000000000001");
    private static readonly Guid OtherAssociationId = Guid.Parse("a9000000-0000-4000-8000-000000000002");
    private static readonly Guid SubscriptionId = Guid.Parse("a9000000-0000-4000-8000-000000000003");
    private static readonly DateTimeOffset Created = new(2026, 11, 30, 8, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset Start = new(2026, 12, 1, 9, 15, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset TrialEnd = new(2026, 12, 8, 9, 15, 0, TimeSpan.Zero);
    private static readonly TimeSpan Tick = TimeSpan.FromTicks(1);

    [Fact]
    public void Demo_without_subscription_can_book()
    {
        Assert.True(AssociationAccess.CanBook(Demo(), null, TrialEnd));
    }

    [Fact]
    public void Demo_with_an_expired_subscription_can_book()
    {
        var subscription = Subscription.StartTrial(SubscriptionId, AssociationId, Start);

        Assert.True(AssociationAccess.CanBook(Demo(), subscription, TrialEnd + Tick));
    }

    [Fact]
    public void Association_without_subscription_cannot_book()
    {
        Assert.False(AssociationAccess.CanBook(Real(), null, Start));
    }

    [Fact]
    public void Trial_allows_booking_until_one_tick_before_its_end()
    {
        var subscription = Subscription.StartTrial(SubscriptionId, AssociationId, Start);

        Assert.True(AssociationAccess.CanBook(Real(), subscription, TrialEnd - Tick));
        Assert.False(AssociationAccess.CanBook(Real(), subscription, TrialEnd));
        Assert.False(AssociationAccess.CanBook(Real(), subscription, TrialEnd + Tick));
    }

    [Fact]
    public void Null_association_is_rejected_first()
    {
        var other = Subscription.StartTrial(SubscriptionId, OtherAssociationId, Start);

        DomainAssert.Rejected(() => AssociationAccess.CanBook(null!, other, Start.ToOffset(TimeSpan.FromHours(1))), "Föreningen saknas.");
    }

    [Fact]
    public void Time_must_be_utc()
    {
        var other = Subscription.StartTrial(SubscriptionId, OtherAssociationId, Start);

        DomainAssert.Rejected(() => AssociationAccess.CanBook(Real(), other, Start.ToOffset(TimeSpan.FromHours(1))), "Tiden måste anges i UTC.");
    }

    [Fact]
    public void Subscription_of_another_association_is_rejected_also_for_demo()
    {
        var other = Subscription.StartTrial(SubscriptionId, OtherAssociationId, Start);

        DomainAssert.Rejected(() => AssociationAccess.CanBook(Real(), other, Start), "Abonnemanget hör inte till föreningen.");
        DomainAssert.Rejected(() => AssociationAccess.CanBook(Demo(), other, Start), "Abonnemanget hör inte till föreningen.");
    }

    private static Association Demo() => new(AssociationId, "Brf Solgläntan", true, null, Created);

    private static Association Real() => new(AssociationId, "Brf Eken", false, "556677-8899", Created);
}
