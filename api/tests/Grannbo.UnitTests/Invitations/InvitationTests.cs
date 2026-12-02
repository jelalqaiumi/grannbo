using Grannbo.Domain.Invitations;
using Grannbo.Domain.Users;
using Grannbo.UnitTests.Shared;
using Xunit;

namespace Grannbo.UnitTests.Invitations;

public sealed class InvitationTests
{
    private static readonly Guid Id = Guid.Parse("aa000000-0000-4000-8000-000000000001");
    private static readonly Guid AssociationId = Guid.Parse("aa000000-0000-4000-8000-000000000002");
    private static readonly Guid ApartmentId = Guid.Parse("aa000000-0000-4000-8000-000000000003");
    private static readonly Guid CreatorId = Guid.Parse("aa000000-0000-4000-8000-000000000004");
    private static readonly DateTimeOffset Created = new(2026, 12, 1, 10, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset Expires = new(2026, 12, 8, 10, 0, 0, TimeSpan.Zero);
    private static readonly GuestPeriod Period = new(new DateOnly(2026, 12, 10), new DateOnly(2026, 12, 12));
    private static readonly TimeSpan Tick = TimeSpan.FromTicks(1);
    private static readonly TimeSpan Plus1 = TimeSpan.FromHours(1);
    private const string GuestMessage = "En gästinbjudan måste ha en tid, och bara en gästinbjudan får ha en.";

    [Fact]
    public void Create_a_resident_invitation_keeps_every_field()
    {
        var hash = Hash(32);

        var invitation = Invitation.Create(Id, AssociationId, ApartmentId, UserRole.Resident, hash, CreatorId, UserRole.Board, Created, Expires, null);

        Assert.Equal(Id, invitation.Id);
        Assert.Equal(AssociationId, invitation.AssociationId);
        Assert.Equal(ApartmentId, invitation.ApartmentId);
        Assert.Equal(UserRole.Resident, invitation.Role);
        Assert.Null(invitation.GuestPeriod);
        Assert.Equal(hash, invitation.CodeHash);
        Assert.Equal(CreatorId, invitation.CreatedByUserId);
        Assert.Equal(Created, invitation.CreatedAtUtc);
        Assert.Equal(Expires, invitation.ExpiresAtUtc);
        Assert.Null(invitation.UsedAtUtc);
        Assert.Null(invitation.UsedByUserId);
        Assert.Null(invitation.RevokedAtUtc);
    }

    [Theory]
    [InlineData(UserRole.Resident)]
    [InlineData(UserRole.Board)]
    public void Create_a_guest_invitation_with_period(UserRole createdByRole)
    {
        var invitation = Invitation.Create(Id, AssociationId, ApartmentId, UserRole.Guest, Hash(32), CreatorId, createdByRole, Created, Expires, Period);

        Assert.Equal(UserRole.Guest, invitation.Role);
        Assert.Equal(Period, invitation.GuestPeriod);
    }

    [Fact]
    public void Create_a_board_invitation_and_a_single_day_guest()
    {
        var day = new GuestPeriod(new DateOnly(2026, 12, 10), new DateOnly(2026, 12, 10));

        Assert.Equal(UserRole.Board, Invitation.Create(Id, AssociationId, ApartmentId, UserRole.Board, Hash(32), CreatorId, UserRole.Board, Created, Expires, null).Role);
        Assert.Equal(day, Invitation.Create(Id, AssociationId, ApartmentId, UserRole.Guest, Hash(32), CreatorId, UserRole.Resident, Created, Expires, day).GuestPeriod);
    }

    [Fact]
    public void Empty_ids_are_rejected_in_order()
    {
        var e = Guid.Empty;
        var r = (UserRole)9;
        DomainAssert.Rejected(() => Invitation.Create(e, e, e, r, null!, e, r, Created, Created, null), "Inbjudans id får inte vara tomt.");
        DomainAssert.Rejected(() => Invitation.Create(Id, e, e, r, null!, e, r, Created, Created, null), "Föreningens id får inte vara tomt.");
        DomainAssert.Rejected(() => Invitation.Create(Id, AssociationId, e, r, null!, e, r, Created, Created, null), "Lägenhetens id får inte vara tomt.");
        DomainAssert.Rejected(() => Invitation.Create(Id, AssociationId, ApartmentId, r, null!, e, r, Created, Created, null), "Användarens id får inte vara tomt.");
    }

    [Theory]
    [InlineData(-1, 0)]
    [InlineData(3, 0)]
    [InlineData(0, -1)]
    [InlineData(0, 3)]
    public void Unknown_roles_are_rejected(int role, int createdByRole)
    {
        DomainAssert.Rejected(
            () => Invitation.Create(Id, AssociationId, ApartmentId, (UserRole)role, null!, CreatorId, (UserRole)createdByRole, Created, Created, null),
            "Okänd roll.");
    }

    [Fact]
    public void A_guest_cannot_invite()
    {
        DomainAssert.Rejected(
            () => Invitation.Create(Id, AssociationId, ApartmentId, UserRole.Guest, null!, CreatorId, UserRole.Guest, Created, Created, null),
            "En gäst kan inte bjuda in någon.");
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(0)]
    [InlineData(31)]
    [InlineData(33)]
    public void Code_hash_must_be_32_bytes(int length)
    {
        var hash = length < 0 ? null : Hash(length);

        DomainAssert.Rejected(
            () => Invitation.Create(Id, AssociationId, ApartmentId, UserRole.Resident, hash!, CreatorId, UserRole.Board, Created.ToOffset(Plus1), Created, null),
            "Inbjudans kod måste vara en hash på 32 byte.");
    }

    [Fact]
    public void Times_must_be_utc()
    {
        const string message = "Tiden måste anges i UTC.";
        DomainAssert.Rejected(() => Invitation.Create(Id, AssociationId, ApartmentId, UserRole.Resident, Hash(32), CreatorId, UserRole.Board, Created.ToOffset(Plus1), Expires, null), message);
        DomainAssert.Rejected(() => Invitation.Create(Id, AssociationId, ApartmentId, UserRole.Resident, Hash(32), CreatorId, UserRole.Board, Created, Expires.ToOffset(Plus1), null), message);
    }

    [Fact]
    public void Expiry_must_be_after_creation()
    {
        const string message = "Inbjudan måste gälla efter att den skapats.";
        DomainAssert.Rejected(() => Invitation.Create(Id, AssociationId, ApartmentId, UserRole.Resident, Hash(32), CreatorId, UserRole.Board, Created, Created, Period), message);
        DomainAssert.Rejected(() => Invitation.Create(Id, AssociationId, ApartmentId, UserRole.Resident, Hash(32), CreatorId, UserRole.Board, Created, Created - Tick, Period), message);
        Assert.Equal(Created + Tick, Invitation.Create(Id, AssociationId, ApartmentId, UserRole.Resident, Hash(32), CreatorId, UserRole.Board, Created, Created + Tick, null).ExpiresAtUtc);
    }

    [Fact]
    public void Guest_invitation_without_period_is_rejected()
    {
        DomainAssert.Rejected(() => Invitation.Create(Id, AssociationId, ApartmentId, UserRole.Guest, Hash(32), CreatorId, UserRole.Resident, Created, Expires, null), GuestMessage);
    }

    [Theory]
    [InlineData(UserRole.Resident)]
    [InlineData(UserRole.Board)]
    public void Other_invitation_with_period_is_rejected(UserRole role)
    {
        DomainAssert.Rejected(() => Invitation.Create(Id, AssociationId, ApartmentId, role, Hash(32), CreatorId, UserRole.Board, Created, Expires, Period), GuestMessage);
    }

    [Fact]
    public void Guest_period_that_ends_before_it_starts_is_rejected()
    {
        var reversed = new GuestPeriod(new DateOnly(2026, 12, 12), new DateOnly(2026, 12, 11));

        DomainAssert.Rejected(
            () => Invitation.Create(Id, AssociationId, ApartmentId, UserRole.Guest, Hash(32), CreatorId, UserRole.Resident, Created, Expires, reversed),
            "Gästens tid måste sluta samma dag eller efter att den börjar.");
    }

    [Fact]
    public void EnsureUsable_accepts_until_one_tick_before_expiry()
    {
        var invitation = Invitation.Create(Id, AssociationId, ApartmentId, UserRole.Resident, Hash(32), CreatorId, UserRole.Board, Created, Expires, null);

        invitation.EnsureUsable(Created);
        invitation.EnsureUsable(Expires - Tick);
        DomainAssert.Rejected(() => invitation.EnsureUsable(Expires), "Inbjudan har gått ut.");
        DomainAssert.Rejected(() => invitation.EnsureUsable(Expires + Tick), "Inbjudan har gått ut.");
    }

    [Fact]
    public void EnsureUsable_requires_utc()
    {
        var invitation = Invitation.Create(Id, AssociationId, ApartmentId, UserRole.Resident, Hash(32), CreatorId, UserRole.Board, Created, Expires, null);

        DomainAssert.Rejected(() => invitation.EnsureUsable(Expires.ToOffset(Plus1)), "Tiden måste anges i UTC.");
    }

    private static byte[] Hash(int length) => Enumerable.Range(1, length).Select(i => (byte)i).ToArray();
}
