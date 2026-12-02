using Grannbo.Domain.Subscriptions;
using Grannbo.UnitTests.Shared;
using Xunit;

namespace Grannbo.UnitTests.Subscriptions;

public sealed class SubscriptionTests
{
    private static readonly Guid Id = Guid.Parse("a8000000-0000-4000-8000-000000000001");
    private static readonly Guid AssociationId = Guid.Parse("a8000000-0000-4000-8000-000000000002");
    private static readonly DateTimeOffset Start = new(2026, 12, 1, 9, 15, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset TrialEnd = new(2026, 12, 8, 9, 15, 0, TimeSpan.Zero);
    private static readonly TimeSpan Tick = TimeSpan.FromTicks(1);

    [Fact]
    public void Trial_length_is_exactly_seven_days()
    {
        Assert.Equal(TimeSpan.FromTicks(6_048_000_000_000), Subscription.TrialLength);
    }

    [Fact]
    public void StartTrial_starts_a_trial_of_seven_days()
    {
        var subscription = Subscription.StartTrial(Id, AssociationId, Start);

        Assert.Equal(Id, subscription.Id);
        Assert.Equal(AssociationId, subscription.AssociationId);
        Assert.Equal(SubscriptionStatus.Trial, subscription.Status);
        Assert.Null(subscription.PlanCode);
        Assert.Equal(Start, subscription.StartedAtUtc);
        Assert.Equal(TrialEnd, subscription.TrialEndsAtUtc);
        Assert.Null(subscription.CurrentPeriodEndsAtUtc);
        Assert.Null(subscription.CancelledAtUtc);
    }

    [Fact]
    public void StartTrial_rejects_empty_ids_in_order()
    {
        var notUtc = Start.ToOffset(TimeSpan.FromHours(1));
        DomainAssert.Rejected(() => Subscription.StartTrial(Guid.Empty, Guid.Empty, notUtc), "Abonnemangets id får inte vara tomt.");
        DomainAssert.Rejected(() => Subscription.StartTrial(Id, Guid.Empty, notUtc), "Föreningens id får inte vara tomt.");
    }

    [Fact]
    public void StartTrial_requires_utc()
    {
        DomainAssert.Rejected(() => Subscription.StartTrial(Id, AssociationId, Start.ToOffset(TimeSpan.FromHours(2))), "Tiden måste anges i UTC.");
    }

    [Fact]
    public void StartTrial_at_the_latest_start_is_accepted_and_one_tick_later_is_rejected()
    {
        var latest = DateTimeOffset.MaxValue - Subscription.TrialLength;

        Assert.Equal(DateTimeOffset.MaxValue, Subscription.StartTrial(Id, AssociationId, latest).TrialEndsAtUtc);
        DomainAssert.Rejected(() => Subscription.StartTrial(Id, AssociationId, latest + Tick), "Provperioden kan inte börja så sent.");
    }

    [Fact]
    public void StatusAt_expires_the_trial_at_its_end()
    {
        var subscription = Subscription.StartTrial(Id, AssociationId, Start);

        Assert.Equal(SubscriptionStatus.Trial, subscription.StatusAt(Start));
        Assert.Equal(SubscriptionStatus.Trial, subscription.StatusAt(TrialEnd - Tick));
        Assert.Equal(SubscriptionStatus.Expired, subscription.StatusAt(TrialEnd));
        Assert.Equal(SubscriptionStatus.Expired, subscription.StatusAt(TrialEnd + Tick));
        Assert.Equal(SubscriptionStatus.Trial, subscription.Status);
    }

    [Fact]
    public void StatusAt_requires_utc()
    {
        var subscription = Subscription.StartTrial(Id, AssociationId, Start);

        DomainAssert.Rejected(() => subscription.StatusAt(TrialEnd.ToOffset(TimeSpan.FromHours(1))), "Tiden måste anges i UTC.");
    }
}
