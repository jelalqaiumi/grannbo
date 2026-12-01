using Grannbo.Domain.Bookings;
using Xunit;

namespace Grannbo.UnitTests.Bookings;

public sealed class BookingStatusTests
{
    [Fact]
    public void Has_the_statuses_in_order()
    {
        Assert.Equal(["Pending", "Confirmed", "Completed", "Cancelled", "Rejected"], Enum.GetNames<BookingStatus>());
    }
}
