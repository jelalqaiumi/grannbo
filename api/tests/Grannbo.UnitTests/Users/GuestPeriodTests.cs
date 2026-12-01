using Grannbo.Domain.Users;
using Xunit;

namespace Grannbo.UnitTests.Users;

public sealed class GuestPeriodTests
{
    [Fact]
    public void Holds_from_and_to_as_local_dates()
    {
        var period = new GuestPeriod(new DateOnly(2026, 12, 10), new DateOnly(2026, 12, 12));

        Assert.Equal(new DateOnly(2026, 12, 10), period.From);
        Assert.Equal(new DateOnly(2026, 12, 12), period.To);
        Assert.Equal(new GuestPeriod(new DateOnly(2026, 12, 10), new DateOnly(2026, 12, 12)), period);
        Assert.NotEqual(new GuestPeriod(new DateOnly(2026, 12, 10), new DateOnly(2026, 12, 13)), period);
    }
}
