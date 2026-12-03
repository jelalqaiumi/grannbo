namespace Grannbo.Domain.Subscriptions;

public sealed class Subscription
{
    public static readonly TimeSpan TrialLength = TimeSpan.FromDays(7);

    // Bara för EF Core.
    private Subscription()
    {
    }

    private Subscription(Guid id, Guid associationId, DateTimeOffset startUtc)
    {
        Id = id;
        AssociationId = associationId;
        Status = SubscriptionStatus.Trial;
        StartedAtUtc = startUtc;
        TrialEndsAtUtc = startUtc + TrialLength;
    }

    public Guid Id { get; }

    public Guid AssociationId { get; }

    public SubscriptionStatus Status { get; }

    public string? PlanCode { get; }

    public DateTimeOffset StartedAtUtc { get; }

    public DateTimeOffset? TrialEndsAtUtc { get; }

    public DateTimeOffset? CurrentPeriodEndsAtUtc { get; }

    public DateTimeOffset? CancelledAtUtc { get; }

    public static Subscription StartTrial(Guid id, Guid associationId, DateTimeOffset startUtc)
    {
        DomainGuard.NotEmpty(id, "Abonnemangets id får inte vara tomt.");
        DomainGuard.NotEmpty(associationId, "Föreningens id får inte vara tomt.");
        DomainGuard.Utc(startUtc);
        if (startUtc > DateTimeOffset.MaxValue - TrialLength)
        {
            throw new DomainException("Provperioden kan inte börja så sent.");
        }

        return new Subscription(id, associationId, startUtc);
    }

    public SubscriptionStatus StatusAt(DateTimeOffset nowUtc)
    {
        DomainGuard.Utc(nowUtc);
        return nowUtc >= TrialEndsAtUtc ? SubscriptionStatus.Expired : Status;
    }
}
