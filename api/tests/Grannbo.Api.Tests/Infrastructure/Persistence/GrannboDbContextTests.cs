using Grannbo.Api.Tests.Database;
using Grannbo.Domain.Apartments;
using Grannbo.Domain.Associations;
using Grannbo.Domain.Bookings;
using Grannbo.Domain.Invitations;
using Grannbo.Domain.Resources;
using Grannbo.Domain.Subscriptions;
using Grannbo.Domain.Users;
using Grannbo.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Metadata;
using Xunit;

namespace Grannbo.Api.Tests.Infrastructure.Persistence;

// Rundgång per entitet (14.3, "EF och domänklasserna", D165): spara, läs i en ny kontext, jämför varje egenskap.
[Collection("Postgres")]
public sealed class GrannboDbContextTests(PostgresFixture fixture)
{
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    private static readonly DateTimeOffset Created = new(2026, 12, 1, 9, 15, 0, TimeSpan.Zero);

    [Fact]
    public void The_model_has_every_entity_and_the_btree_gist_extension()
    {
        using var db = new GrannboDbContext(new DbContextOptionsBuilder<GrannboDbContext>().UseNpgsql("Host=127.0.0.1;Port=1").Options);

        var tables = db.Model.GetEntityTypes().Select(t => t.GetTableName()).Order(StringComparer.Ordinal);

        Assert.Equal(
            ["Apartments", "Associations", "Bookings", "Invitations", "ResourceImages", "ResourceRules", "Resources", "Subscriptions", "Users"],
            tables);
        Assert.Contains(db.GetService<IDesignTimeModel>().Model.GetAnnotations(), a => a.Name == "Npgsql:PostgresExtension:btree_gist");
        Assert.NotNull(db.Associations);
        Assert.NotNull(db.Apartments);
        Assert.NotNull(db.Users);
        Assert.NotNull(db.Resources);
        Assert.NotNull(db.ResourceImages);
        Assert.NotNull(db.ResourceRules);
        Assert.NotNull(db.Bookings);
        Assert.NotNull(db.Subscriptions);
        Assert.NotNull(db.Invitations);
    }

    [Fact]
    public async Task Every_entity_round_trips_with_every_property()
    {
        await using var database = await fixture.CreateDatabaseAsync(Ct);
        var association = new Association(Guid.CreateVersion7(), "Brf Eken", false, "556677-8899", Created);
        var apartment = new Apartment(Guid.CreateVersion7(), association.Id, "1201");
        var host = new User(Guid.CreateVersion7(), association.Id, apartment.Id, "Boende 1201", UserRole.Resident);
        var guestPeriod = new GuestPeriod(new DateOnly(2026, 12, 10), new DateOnly(2026, 12, 12));
        var guest = new User(Guid.CreateVersion7(), association.Id, apartment.Id, "Gäst", UserRole.Guest, guestPeriod, host.Id);
        var resource = new Resource(Guid.CreateVersion7(), association.Id, ResourceType.Sauna, "Bastun", "Bastu med plats för fyra.", 4, "Kvällar");
        var image = resource.AddImage(Guid.CreateVersion7(), "https://cdn.example/bastu.avif", "Bastun", 1600, 900, "image/avif");
        var rule = resource.AddRule(Guid.CreateVersion7(), "FixedTimeSlots", """{"slots":[]}""");
        var booking = Booking.Create(Guid.CreateVersion7(), association.Id, resource.Id, apartment.Id, guest.Id, Created.AddDays(6), Created.AddDays(6).AddHours(3), true, Created);
        booking.Cancel(Created.AddDays(1));
        var subscription = Subscription.StartTrial(Guid.CreateVersion7(), association.Id, Created);
        var residentInvitation = Invitation.Create(Guid.CreateVersion7(), association.Id, apartment.Id, UserRole.Resident, Hash(1), host.Id, UserRole.Board, Created, Created.AddDays(7), null);
        var guestInvitation = Invitation.Create(Guid.CreateVersion7(), association.Id, apartment.Id, UserRole.Guest, Hash(2), host.Id, UserRole.Resident, Created, Created.AddDays(3), guestPeriod);

        await using (var db = database.CreateContext())
        {
            db.AddRange(association, apartment, host, guest, resource, booking, subscription, residentInvitation, guestInvitation);
            await db.SaveChangesAsync(Ct);
        }

        // Föreningen och användaren pekar på varandra; den registrerande användaren sätts i ett andra steg.
        await using (var db = database.CreateContext())
        {
            db.Attach(association);
            association.SetRegisteredBy(host.Id);
            association.MarkVerified(Created.AddHours(2));
            await db.SaveChangesAsync(Ct);
        }

        await using var read = database.CreateContext();
        var a = await read.Associations.SingleAsync(Ct);
        Assert.Equal(
            (association.Id, association.Name, association.IsDemo, association.OrganizationNumber, association.CreatedAtUtc, association.RegisteredByUserId, association.VerifiedAtUtc),
            (a.Id, a.Name, a.IsDemo, a.OrganizationNumber, a.CreatedAtUtc, a.RegisteredByUserId, a.VerifiedAtUtc));
        var ap = await read.Apartments.SingleAsync(Ct);
        Assert.Equal((apartment.Id, apartment.AssociationId, apartment.Number), (ap.Id, ap.AssociationId, ap.Number));
        var h = await read.Users.SingleAsync(u => u.Id == host.Id, Ct);
        Assert.Equal(
            (host.Id, host.AssociationId, host.ApartmentId, host.DisplayName, host.Role, (Guid?)null),
            (h.Id, h.AssociationId, h.ApartmentId, h.DisplayName, h.Role, h.InvitedByUserId));
        Assert.Null(h.GuestPeriod);
        var g = await read.Users.SingleAsync(u => u.Id == guest.Id, Ct);
        Assert.Equal((UserRole.Guest, guestPeriod, (Guid?)host.Id, "Gäst"), (g.Role, g.GuestPeriod, g.InvitedByUserId, g.DisplayName));
        var r = await read.Resources.Include(x => x.Images).Include(x => x.Rules).SingleAsync(Ct);
        Assert.Equal(
            (resource.Id, resource.AssociationId, resource.Type, resource.Name, resource.Description, resource.Capacity, resource.OpeningHours),
            (r.Id, r.AssociationId, r.Type, r.Name, r.Description, r.Capacity, r.OpeningHours));
        var i = Assert.Single(r.Images);
        Assert.Equal(
            (image.Id, image.ResourceId, image.Url, image.AltText, image.Width, image.Height, image.ContentType, image.Position),
            (i.Id, i.ResourceId, i.Url, i.AltText, i.Width, i.Height, i.ContentType, i.Position));
        var ru = Assert.Single(r.Rules);
        Assert.Equal((rule.Id, rule.ResourceId, rule.RuleType, rule.Position), (ru.Id, ru.ResourceId, ru.RuleType, ru.Position));
        Assert.Equal("""{"slots": []}""", ru.Parameters);
        var b = await read.Bookings.SingleAsync(Ct);
        Assert.Equal(
            (booking.Id, booking.AssociationId, booking.ResourceId, booking.ApartmentId, booking.CreatedByUserId, booking.StartUtc, booking.EndUtc, booking.Status, booking.CreatedAtUtc, booking.CancelledAtUtc),
            (b.Id, b.AssociationId, b.ResourceId, b.ApartmentId, b.CreatedByUserId, b.StartUtc, b.EndUtc, b.Status, b.CreatedAtUtc, b.CancelledAtUtc));
        Assert.Equal(BookingStatus.Cancelled, b.Status);
        var s = await read.Subscriptions.SingleAsync(Ct);
        Assert.Equal(
            (subscription.Id, subscription.AssociationId, subscription.Status, subscription.PlanCode, subscription.StartedAtUtc, subscription.TrialEndsAtUtc, subscription.CurrentPeriodEndsAtUtc, subscription.CancelledAtUtc),
            (s.Id, s.AssociationId, s.Status, s.PlanCode, s.StartedAtUtc, s.TrialEndsAtUtc, s.CurrentPeriodEndsAtUtc, s.CancelledAtUtc));
        var ri = await read.Invitations.SingleAsync(x => x.Id == residentInvitation.Id, Ct);
        AssertInvitation(residentInvitation, ri);
        Assert.Null(ri.GuestPeriod);
        var gi = await read.Invitations.SingleAsync(x => x.Id == guestInvitation.Id, Ct);
        AssertInvitation(guestInvitation, gi);
        Assert.Equal(guestPeriod, gi.GuestPeriod);
    }

    private static void AssertInvitation(Invitation expected, Invitation actual)
    {
        Assert.Equal(
            (expected.Id, expected.AssociationId, expected.ApartmentId, expected.Role, expected.CreatedByUserId, expected.CreatedAtUtc, expected.ExpiresAtUtc, expected.UsedAtUtc, expected.UsedByUserId, expected.RevokedAtUtc),
            (actual.Id, actual.AssociationId, actual.ApartmentId, actual.Role, actual.CreatedByUserId, actual.CreatedAtUtc, actual.ExpiresAtUtc, actual.UsedAtUtc, actual.UsedByUserId, actual.RevokedAtUtc));
        Assert.Equal(expected.CodeHash, actual.CodeHash);
    }

    private static byte[] Hash(byte seed) => Enumerable.Range(0, 32).Select(i => (byte)(seed + i)).ToArray();
}
