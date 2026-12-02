using Grannbo.Domain.Bookings;
using Grannbo.UnitTests.Shared;
using Xunit;

namespace Grannbo.UnitTests.Bookings;

public sealed class BookingTests
{
    private static readonly Guid Id = Guid.Parse("a7000000-0000-4000-8000-000000000001");
    private static readonly Guid AssociationId = Guid.Parse("a7000000-0000-4000-8000-000000000002");
    private static readonly Guid ResourceId = Guid.Parse("a7000000-0000-4000-8000-000000000003");
    private static readonly Guid ApartmentId = Guid.Parse("a7000000-0000-4000-8000-000000000004");
    private static readonly Guid UserId = Guid.Parse("a7000000-0000-4000-8000-000000000005");
    private static readonly DateTimeOffset Start = new(2026, 12, 7, 6, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset End = new(2026, 12, 7, 9, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset Created = new(2026, 12, 1, 10, 0, 0, TimeSpan.Zero);
    private static readonly TimeSpan Plus1 = TimeSpan.FromHours(1);
    private static readonly TimeSpan Tick = TimeSpan.FromTicks(1);

    [Fact]
    public void Create_without_approval_is_confirmed()
    {
        var booking = Create(false);

        Assert.Equal(Id, booking.Id);
        Assert.Equal(AssociationId, booking.AssociationId);
        Assert.Equal(ResourceId, booking.ResourceId);
        Assert.Equal(ApartmentId, booking.ApartmentId);
        Assert.Equal(UserId, booking.CreatedByUserId);
        Assert.Equal(Start, booking.StartUtc);
        Assert.Equal(End, booking.EndUtc);
        Assert.Equal(Created, booking.CreatedAtUtc);
        Assert.Equal(BookingStatus.Confirmed, booking.Status);
        Assert.Null(booking.CancelledAtUtc);
    }

    [Fact]
    public void Create_with_approval_is_pending()
    {
        Assert.Equal(BookingStatus.Pending, Create(true).Status);
    }

    [Fact]
    public void Empty_ids_are_rejected_in_order()
    {
        var e = Guid.Empty;
        var bad = Start.ToOffset(Plus1);
        DomainAssert.Rejected(() => Booking.Create(e, e, e, e, e, bad, bad, false, bad), "Bokningens id får inte vara tomt.");
        DomainAssert.Rejected(() => Booking.Create(Id, e, e, e, e, bad, bad, false, bad), "Föreningens id får inte vara tomt.");
        DomainAssert.Rejected(() => Booking.Create(Id, AssociationId, e, e, e, bad, bad, false, bad), "Lokalens id får inte vara tomt.");
        DomainAssert.Rejected(() => Booking.Create(Id, AssociationId, ResourceId, e, e, bad, bad, false, bad), "Lägenhetens id får inte vara tomt.");
        DomainAssert.Rejected(() => Booking.Create(Id, AssociationId, ResourceId, ApartmentId, e, bad, bad, false, bad), "Användarens id får inte vara tomt.");
    }

    [Fact]
    public void Each_time_must_be_utc()
    {
        const string message = "Tiden måste anges i UTC.";
        DomainAssert.Rejected(() => Booking.Create(Id, AssociationId, ResourceId, ApartmentId, UserId, Start.ToOffset(Plus1), End, false, Created), message);
        DomainAssert.Rejected(() => Booking.Create(Id, AssociationId, ResourceId, ApartmentId, UserId, Start, End.ToOffset(Plus1), false, Created), message);
        DomainAssert.Rejected(() => Booking.Create(Id, AssociationId, ResourceId, ApartmentId, UserId, Start, End, false, Created.ToOffset(Plus1)), message);
    }

    [Fact]
    public void End_must_be_after_start()
    {
        const string message = "Passets slut måste vara efter starten.";
        DomainAssert.Rejected(() => Booking.Create(Id, AssociationId, ResourceId, ApartmentId, UserId, Start, Start, false, Created), message);
        DomainAssert.Rejected(() => Booking.Create(Id, AssociationId, ResourceId, ApartmentId, UserId, Start, Start - Tick, false, Created), message);
        Assert.Equal(Start + Tick, Booking.Create(Id, AssociationId, ResourceId, ApartmentId, UserId, Start, Start + Tick, false, Created).EndUtc);
    }

    [Fact]
    public void StatusAt_completes_a_confirmed_booking_from_its_end()
    {
        var booking = Create(false);

        Assert.Equal(BookingStatus.Confirmed, booking.StatusAt(End - Tick));
        Assert.Equal(BookingStatus.Completed, booking.StatusAt(End));
        Assert.Equal(BookingStatus.Completed, booking.StatusAt(End + Tick));
        Assert.Equal(BookingStatus.Confirmed, booking.Status);
    }

    [Fact]
    public void StatusAt_keeps_pending_after_the_end()
    {
        var booking = Create(true);

        Assert.Equal(BookingStatus.Pending, booking.StatusAt(End - Tick));
        Assert.Equal(BookingStatus.Pending, booking.StatusAt(End));
        Assert.Equal(BookingStatus.Pending, booking.StatusAt(End + Tick));
    }

    [Fact]
    public void StatusAt_requires_utc()
    {
        DomainAssert.Rejected(() => Create(false).StatusAt(End.ToOffset(Plus1)), "Tiden måste anges i UTC.");
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void Cancel_before_the_end_cancels(bool requiresApproval)
    {
        var booking = Create(requiresApproval);
        var now = End - Tick;

        booking.Cancel(now);

        Assert.Equal(BookingStatus.Cancelled, booking.Status);
        Assert.Equal(BookingStatus.Cancelled, booking.StatusAt(End + Tick));
        Assert.Equal(now, booking.CancelledAtUtc);
    }

    [Fact]
    public void Cancel_a_pending_booking_after_the_end_cancels()
    {
        var booking = Create(true);

        booking.Cancel(End + Tick);

        Assert.Equal(BookingStatus.Cancelled, booking.Status);
    }

    [Fact]
    public void Cancel_a_completed_booking_is_rejected()
    {
        var booking = Create(false);

        DomainAssert.Rejected(() => booking.Cancel(End), "Bara en väntande eller bekräftad bokning kan avbokas.");
        Assert.Equal(BookingStatus.Confirmed, booking.Status);
        Assert.Null(booking.CancelledAtUtc);
    }

    [Fact]
    public void Cancel_twice_is_rejected_and_keeps_the_first_time()
    {
        var booking = Create(false);
        var first = Start - Tick;
        booking.Cancel(first);

        DomainAssert.Rejected(() => booking.Cancel(Start), "Bara en väntande eller bekräftad bokning kan avbokas.");
        Assert.Equal(first, booking.CancelledAtUtc);
    }

    [Fact]
    public void Cancel_requires_utc()
    {
        var booking = Create(false);

        DomainAssert.Rejected(() => booking.Cancel(Start.ToOffset(Plus1)), "Tiden måste anges i UTC.");
        Assert.Equal(BookingStatus.Confirmed, booking.Status);
    }

    private static Booking Create(bool requiresApproval) =>
        Booking.Create(Id, AssociationId, ResourceId, ApartmentId, UserId, Start, End, requiresApproval, Created);
}
