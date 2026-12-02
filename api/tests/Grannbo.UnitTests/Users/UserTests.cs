using System.Globalization;
using Grannbo.Domain.Time;
using Grannbo.Domain.Users;
using Grannbo.UnitTests.Shared;
using Xunit;

namespace Grannbo.UnitTests.Users;

public sealed class UserTests
{
    private static readonly Guid Id = Guid.Parse("c1000000-0000-4000-8000-000000000001");
    private static readonly Guid AssociationId = Guid.Parse("c2000000-0000-4000-8000-000000000002");
    private static readonly Guid ApartmentId = Guid.Parse("c3000000-0000-4000-8000-000000000003");
    private static readonly Guid HostId = Guid.Parse("c4000000-0000-4000-8000-000000000004");
    private static readonly GuestPeriod December = new(new DateOnly(2026, 12, 10), new DateOnly(2026, 12, 12));
    private static readonly GuestPeriod July = new(new DateOnly(2026, 7, 10), new DateOnly(2026, 7, 12));

    public static TheoryData<string, string, bool> NameLengths => TextLengthCases.For(100);

    [Fact]
    public void Creates_a_resident_without_guest_fields()
    {
        var user = new User(Id, AssociationId, ApartmentId, "Boende 1001", UserRole.Resident);

        Assert.Equal(Id, user.Id);
        Assert.Equal(AssociationId, user.AssociationId);
        Assert.Equal(ApartmentId, user.ApartmentId);
        Assert.Equal("Boende 1001", user.DisplayName);
        Assert.Equal(UserRole.Resident, user.Role);
        Assert.Null(user.GuestPeriod);
        Assert.Null(user.InvitedByUserId);
    }

    [Fact]
    public void Creates_a_board_member()
    {
        Assert.Equal(UserRole.Board, new User(Id, AssociationId, ApartmentId, "Ordförande", UserRole.Board).Role);
    }

    [Fact]
    public void Creates_a_guest_with_period_and_host()
    {
        var user = new User(Id, AssociationId, ApartmentId, "Gäst", UserRole.Guest, December, HostId);

        Assert.Equal(UserRole.Guest, user.Role);
        Assert.Equal(December, user.GuestPeriod);
        Assert.Equal(HostId, user.InvitedByUserId);
    }

    [Fact]
    public void Creates_a_guest_for_a_single_day()
    {
        var day = new GuestPeriod(new DateOnly(2026, 12, 10), new DateOnly(2026, 12, 10));

        Assert.Equal(day, new User(Id, AssociationId, ApartmentId, "Gäst", UserRole.Guest, day, HostId).GuestPeriod);
    }

    [Fact]
    public void Empty_ids_are_rejected_in_order()
    {
        DomainAssert.Rejected(() => new User(Guid.Empty, Guid.Empty, Guid.Empty, "", (UserRole)9), "Användarens id får inte vara tomt.");
        DomainAssert.Rejected(() => new User(Id, Guid.Empty, Guid.Empty, "", (UserRole)9), "Föreningens id får inte vara tomt.");
        DomainAssert.Rejected(() => new User(Id, AssociationId, Guid.Empty, "", (UserRole)9), "Användaren måste höra till en lägenhet.");
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData(" ")]
    public void Empty_name_is_rejected(string? name)
    {
        DomainAssert.Rejected(() => new User(Id, AssociationId, ApartmentId, name!, (UserRole)9), "Användarens namn får inte vara tomt.");
    }

    [Theory]
    [MemberData(nameof(NameLengths))]
    public void Name_length_is_counted_in_text_elements_and_utf16_units(string label, string name, bool accepted)
    {
        Assert.NotEmpty(label);
        if (accepted)
        {
            Assert.Equal(name, new User(Id, AssociationId, ApartmentId, name, UserRole.Resident).DisplayName);
        }
        else
        {
            DomainAssert.Rejected(() => new User(Id, AssociationId, ApartmentId, name, UserRole.Resident), "Användarens namn får vara högst 100 tecken.");
        }
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(3)]
    public void Unknown_role_is_rejected(int role)
    {
        DomainAssert.Rejected(() => new User(Id, AssociationId, ApartmentId, "Boende", (UserRole)role, December, Guid.Empty), "Okänd roll.");
    }

    [Fact]
    public void Guest_without_period_is_rejected()
    {
        DomainAssert.Rejected(
            () => new User(Id, AssociationId, ApartmentId, "Gäst", UserRole.Guest, null, HostId),
            "En gäst måste ha en tid och en värd, och bara en gäst får ha dem.");
    }

    [Fact]
    public void Guest_without_host_is_rejected()
    {
        DomainAssert.Rejected(
            () => new User(Id, AssociationId, ApartmentId, "Gäst", UserRole.Guest, December, null),
            "En gäst måste ha en tid och en värd, och bara en gäst får ha dem.");
    }

    [Theory]
    [InlineData(UserRole.Resident)]
    [InlineData(UserRole.Board)]
    public void Other_role_with_period_or_host_is_rejected(UserRole role)
    {
        const string message = "En gäst måste ha en tid och en värd, och bara en gäst får ha dem.";
        DomainAssert.Rejected(() => new User(Id, AssociationId, ApartmentId, "Boende", role, December, null), message);
        DomainAssert.Rejected(() => new User(Id, AssociationId, ApartmentId, "Boende", role, null, HostId), message);
        DomainAssert.Rejected(() => new User(Id, AssociationId, ApartmentId, "Boende", role, December, HostId), message);
        DomainAssert.Rejected(() => new User(Id, AssociationId, ApartmentId, "Boende", role, null, Guid.Empty), message);
    }

    [Fact]
    public void Guest_with_empty_host_id_is_rejected()
    {
        DomainAssert.Rejected(
            () => new User(Id, AssociationId, ApartmentId, "Gäst", UserRole.Guest, December, Guid.Empty),
            "Värdens id får inte vara tomt.");
    }

    [Fact]
    public void Guest_period_that_ends_before_it_starts_is_rejected()
    {
        var reversed = new GuestPeriod(new DateOnly(2026, 12, 12), new DateOnly(2026, 12, 11));

        DomainAssert.Rejected(
            () => new User(Id, AssociationId, ApartmentId, "Gäst", UserRole.Guest, reversed, HostId),
            "Gästens tid måste sluta samma dag eller efter att den börjar.");
    }

    [Fact]
    public void SetGuestPeriod_replaces_the_period()
    {
        var user = new User(Id, AssociationId, ApartmentId, "Gäst", UserRole.Guest, December, HostId);
        var day = new GuestPeriod(new DateOnly(2026, 12, 20), new DateOnly(2026, 12, 20));

        user.SetGuestPeriod(July);
        Assert.Equal(July, user.GuestPeriod);
        user.SetGuestPeriod(day);
        Assert.Equal(day, user.GuestPeriod);
    }

    [Fact]
    public void SetGuestPeriod_rejects_null()
    {
        var resident = new User(Id, AssociationId, ApartmentId, "Boende", UserRole.Resident);

        DomainAssert.Rejected(() => resident.SetGuestPeriod(null!), "Gästens tid saknas.");
    }

    [Fact]
    public void SetGuestPeriod_rejects_other_roles()
    {
        var resident = new User(Id, AssociationId, ApartmentId, "Boende", UserRole.Resident);
        var reversed = new GuestPeriod(new DateOnly(2026, 12, 12), new DateOnly(2026, 12, 11));

        DomainAssert.Rejected(() => resident.SetGuestPeriod(reversed), "Bara en gäst har en tid.");
        Assert.Null(resident.GuestPeriod);
    }

    [Fact]
    public void SetGuestPeriod_rejects_a_reversed_period_and_keeps_the_old()
    {
        var user = new User(Id, AssociationId, ApartmentId, "Gäst", UserRole.Guest, December, HostId);
        var reversed = new GuestPeriod(new DateOnly(2026, 12, 12), new DateOnly(2026, 12, 11));

        DomainAssert.Rejected(() => user.SetGuestPeriod(reversed), "Gästens tid måste sluta samma dag eller efter att den börjar.");
        Assert.Equal(December, user.GuestPeriod);
    }

    [Theory]
    [InlineData(2026, 12, 9, false)]
    [InlineData(2026, 12, 10, true)]
    [InlineData(2026, 12, 12, true)]
    [InlineData(2026, 12, 13, false)]
    public void IsGuestActiveOn_includes_both_ends(int year, int month, int day, bool expected)
    {
        var guest = new User(Id, AssociationId, ApartmentId, "Gäst", UserRole.Guest, December, HostId);
        var resident = new User(Id, AssociationId, ApartmentId, "Boende", UserRole.Resident);
        var board = new User(Id, AssociationId, ApartmentId, "Styrelse", UserRole.Board);
        var date = new DateOnly(year, month, day);

        Assert.Equal(expected, guest.IsGuestActiveOn(date));
        Assert.True(resident.IsGuestActiveOn(date));
        Assert.True(board.IsGuestActiveOn(date));
    }

    [Theory]
    [InlineData("2026-12-12T22:59:59Z", true)]
    [InlineData("2026-12-12T23:00:00Z", false)]
    public void IsGuestActiveOn_at_local_midnight_in_winter(string utc, bool expected)
    {
        var guest = new User(Id, AssociationId, ApartmentId, "Gäst", UserRole.Guest, December, HostId);

        Assert.Equal(expected, guest.IsGuestActiveOn(StockholmTime.LocalDate(DateTimeOffset.Parse(utc, CultureInfo.InvariantCulture).ToOffset(TimeSpan.Zero))));
    }

    [Theory]
    [InlineData("2026-07-12T21:59:59Z", true)]
    [InlineData("2026-07-12T22:00:00Z", false)]
    public void IsGuestActiveOn_at_local_midnight_in_summer(string utc, bool expected)
    {
        var guest = new User(Id, AssociationId, ApartmentId, "Gäst", UserRole.Guest, July, HostId);

        Assert.Equal(expected, guest.IsGuestActiveOn(StockholmTime.LocalDate(DateTimeOffset.Parse(utc, CultureInfo.InvariantCulture).ToOffset(TimeSpan.Zero))));
    }
}
