using Grannbo.Domain.Subscriptions;
using Xunit;

namespace Grannbo.UnitTests.Subscriptions;

public sealed class SubscriptionStatusTests
{
    [Fact]
    public void Has_the_statuses_in_order()
    {
        Assert.Equal(["Trial", "Active", "PastDue", "Cancelled", "Expired"], Enum.GetNames<SubscriptionStatus>());
    }
}
