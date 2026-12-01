using Grannbo.Domain.Associations;

namespace Grannbo.Domain.Subscriptions;

public static class AssociationAccess
{
    public static bool CanBook(Association association, Subscription? subscription, DateTimeOffset nowUtc)
    {
        if (association is null)
        {
            throw new DomainException("Föreningen saknas.");
        }

        DomainGuard.Utc(nowUtc);
        if (subscription is not null && subscription.AssociationId != association.Id)
        {
            throw new DomainException("Abonnemanget hör inte till föreningen.");
        }

        return association.IsDemo || (subscription is not null && subscription.StatusAt(nowUtc) == SubscriptionStatus.Trial);
    }
}
