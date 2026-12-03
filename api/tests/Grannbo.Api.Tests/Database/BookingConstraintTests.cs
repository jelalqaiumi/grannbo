using Grannbo.Domain.Bookings;
using Grannbo.Domain.Invitations;
using Grannbo.Domain.Subscriptions;
using Grannbo.Domain.Users;
using Grannbo.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Xunit;

namespace Grannbo.Api.Tests.Database;

// Spärrarna i databasen (14.3): dubbelbokning, villkoren och föreningsgränsen (D124, D125, D133).
[Collection("Postgres")]
public sealed class BookingConstraintTests(PostgresFixture fixture)
{
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    private static readonly DateTimeOffset Ten = new(2026, 12, 7, 9, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset Eleven = new(2026, 12, 7, 10, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset Twelve = new(2026, 12, 7, 11, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset Thirteen = new(2026, 12, 7, 12, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset Now = new(2026, 12, 1, 9, 0, 0, TimeSpan.Zero);

    [Fact]
    public async Task Same_resource_and_start_gives_23505_from_the_partial_index()
    {
        var (database, a, _) = await SeedAsync();
        await using var _d = database;
        await SaveAsync(database, db => db.Bookings.Add(BookingIn(a, Ten, Twelve)));

        var ex = await SaveFailsAsync(database, db => db.Bookings.Add(BookingIn(a, Ten, Eleven)));

        Assert.Equal("23505", ex.SqlState);
        Assert.Equal("IX_Bookings_ResourceId_StartUtc_Active", ex.ConstraintName);
    }

    [Fact]
    public async Task Overlap_with_another_start_gives_23P01_from_the_exclusion()
    {
        var (database, a, _) = await SeedAsync();
        await using var _d = database;
        await SaveAsync(database, db => db.Bookings.Add(BookingIn(a, Ten, Twelve)));

        var ex = await SaveFailsAsync(database, db => db.Bookings.Add(BookingIn(a, Eleven, Thirteen)));

        Assert.Equal("23P01", ex.SqlState);
        Assert.Equal("EX_Bookings_ResourceId_Period_Active", ex.ConstraintName);
    }

    [Fact]
    public async Task Adjacent_slots_and_the_other_associations_resource_do_not_block()
    {
        var (database, a, b) = await SeedAsync();
        await using var _d = database;

        await SaveAsync(database, db =>
        {
            db.Bookings.Add(BookingIn(a, Ten, Eleven));
            db.Bookings.Add(BookingIn(a, Eleven, Twelve));
            db.Bookings.Add(BookingIn(b, Ten, Eleven));
        });

        Assert.Equal(3, await CountAsync(database, "SELECT count(*) FROM \"Bookings\""));
    }

    [Fact]
    public async Task A_cancelled_booking_does_not_block_the_slot()
    {
        var (database, a, _) = await SeedAsync();
        await using var _d = database;
        var cancelled = BookingIn(a, Ten, Twelve);
        cancelled.Cancel(Now);
        await SaveAsync(database, db => db.Bookings.Add(cancelled));

        await SaveAsync(database, db => db.Bookings.Add(BookingIn(a, Ten, Eleven)));
        await SaveAsync(database, db => db.Bookings.Add(BookingIn(a, Eleven, Thirteen)));

        Assert.Equal(1, await CountAsync(database, "SELECT count(*) FROM \"Bookings\" WHERE \"Status\" = 'Cancelled'"));
    }

    [Fact]
    public async Task A_rejected_booking_does_not_block_the_slot()
    {
        var (database, a, _) = await SeedAsync();
        await using var _d = database;
        var rejected = BookingIn(a, Ten, Twelve);
        await SaveAsync(database, db => db.Bookings.Add(rejected));
        await ExecuteAsync(database, $"UPDATE \"Bookings\" SET \"Status\" = 'Rejected' WHERE \"Id\" = '{rejected.Id}'");

        await SaveAsync(database, db => db.Bookings.Add(BookingIn(a, Ten, Eleven)));
        await SaveAsync(database, db => db.Bookings.Add(BookingIn(a, Eleven, Thirteen)));

        Assert.Equal(1, await CountAsync(database, "SELECT count(*) FROM \"Bookings\" WHERE \"Status\" = 'Rejected'"));
    }

    [Theory]
    [InlineData("\"EndUtc\" = \"StartUtc\"", "CK_Bookings_Period")]
    [InlineData("\"EndUtc\" = \"StartUtc\" - interval '1 hour'", "CK_Bookings_Period")]
    [InlineData("\"Status\" = 'Done'", "CK_Bookings_Status")]
    public async Task Booking_checks_stop_wrong_values(string set, string constraint)
    {
        var (database, a, _) = await SeedAsync();
        await using var _d = database;
        await SaveAsync(database, db => db.Bookings.Add(BookingIn(a, Ten, Twelve)));

        var ex = await Assert.ThrowsAsync<PostgresException>(() => ExecuteAsync(database, $"UPDATE \"Bookings\" SET {set}"));

        Assert.Equal("23514", ex.SqlState);
        Assert.Equal(constraint, ex.ConstraintName);
    }

    [Theory]
    [InlineData("Pending")]
    [InlineData("Confirmed")]
    [InlineData("Completed")]
    [InlineData("Cancelled")]
    [InlineData("Rejected")]
    public async Task Every_booking_status_is_allowed(string status)
    {
        var (database, a, _) = await SeedAsync();
        await using var _d = database;
        await SaveAsync(database, db => db.Bookings.Add(BookingIn(a, Ten, Twelve)));

        await ExecuteAsync(database, $"UPDATE \"Bookings\" SET \"Status\" = '{status}'");
    }

    [Fact]
    public async Task Registering_user_from_another_association_gives_23503()
    {
        var (database, a, b) = await SeedAsync();
        await using var _d = database;

        var ex = await SaveFailsAsync(database, db =>
        {
            db.Attach(a.Association);
            a.Association.SetRegisteredBy(b.User.Id);
        });

        Assert.Equal("23503", ex.SqlState);
        Assert.Equal("FK_Associations_Users_RegisteredByUserId_Id", ex.ConstraintName);
    }

    [Fact]
    public async Task User_in_an_apartment_of_another_association_gives_23503()
    {
        var (database, a, b) = await SeedAsync();
        await using var _d = database;

        var ex = await SaveFailsAsync(database, db => db.Users.Add(new User(Guid.CreateVersion7(), a.Association.Id, b.Apartment.Id, "Fel", UserRole.Resident)));

        Assert.Equal("23503", ex.SqlState);
        Assert.Equal("FK_Users_Apartments_ApartmentId_AssociationId", ex.ConstraintName);
    }

    [Fact]
    public async Task Guest_invited_by_a_user_of_another_association_gives_23503()
    {
        var (database, a, b) = await SeedAsync();
        await using var _d = database;
        var period = new GuestPeriod(new DateOnly(2026, 12, 10), new DateOnly(2026, 12, 12));

        var ex = await SaveFailsAsync(database, db => db.Users.Add(new User(Guid.CreateVersion7(), a.Association.Id, a.Apartment.Id, "Gäst", UserRole.Guest, period, b.User.Id)));

        Assert.Equal("23503", ex.SqlState);
        Assert.Equal("FK_Users_Users_InvitedByUserId_AssociationId", ex.ConstraintName);
    }

    [Fact]
    public async Task Booking_that_mixes_associations_gives_23503_for_each_key()
    {
        var (database, a, b) = await SeedAsync();
        await using var _d = database;

        var resource = await SaveFailsAsync(database, db => db.Bookings.Add(Booking.Create(Guid.CreateVersion7(), a.Association.Id, b.Resource.Id, a.Apartment.Id, a.User.Id, Ten, Twelve, false, Now)));
        var apartment = await SaveFailsAsync(database, db => db.Bookings.Add(Booking.Create(Guid.CreateVersion7(), a.Association.Id, a.Resource.Id, b.Apartment.Id, a.User.Id, Ten, Twelve, false, Now)));
        var user = await SaveFailsAsync(database, db => db.Bookings.Add(Booking.Create(Guid.CreateVersion7(), a.Association.Id, a.Resource.Id, a.Apartment.Id, b.User.Id, Ten, Twelve, false, Now)));

        Assert.Equal(["23503", "23503", "23503"], new[] { resource.SqlState, apartment.SqlState, user.SqlState });
        Assert.Equal("FK_Bookings_Resources_ResourceId_AssociationId", resource.ConstraintName);
        Assert.Equal("FK_Bookings_Apartments_ApartmentId_AssociationId", apartment.ConstraintName);
        Assert.Equal("FK_Bookings_Users_CreatedByUserId_AssociationId", user.ConstraintName);
    }

    [Fact]
    public async Task Invitation_that_mixes_associations_gives_23503_for_each_key()
    {
        var (database, a, b) = await SeedAsync();
        await using var _d = database;

        var apartment = await SaveFailsAsync(database, db => db.Invitations.Add(InvitationIn(a.Association.Id, b.Apartment.Id, a.User.Id, 1)));
        var creator = await SaveFailsAsync(database, db => db.Invitations.Add(InvitationIn(a.Association.Id, a.Apartment.Id, b.User.Id, 2)));
        var invitation = InvitationIn(a.Association.Id, a.Apartment.Id, a.User.Id, 3);
        await SaveAsync(database, db => db.Invitations.Add(invitation));
        var usedBy = await Assert.ThrowsAsync<PostgresException>(() => ExecuteAsync(database, $"UPDATE \"Invitations\" SET \"UsedByUserId\" = '{b.User.Id}' WHERE \"Id\" = '{invitation.Id}'"));

        Assert.Equal(["23503", "23503", "23503"], new[] { apartment.SqlState, creator.SqlState, usedBy.SqlState });
        Assert.Equal("FK_Invitations_Apartments_ApartmentId_AssociationId", apartment.ConstraintName);
        Assert.Equal("FK_Invitations_Users_CreatedByUserId_AssociationId", creator.ConstraintName);
        Assert.Equal("FK_Invitations_Users_UsedByUserId_AssociationId", usedBy.ConstraintName);
        await ExecuteAsync(database, $"UPDATE \"Invitations\" SET \"UsedByUserId\" = '{a.User.Id}' WHERE \"Id\" = '{invitation.Id}'");
    }

    [Fact]
    public async Task Demo_association_with_organization_number_is_stopped()
    {
        var (database, a, _) = await SeedAsync();
        await using var _d = database;
        await ExecuteAsync(database, $"UPDATE \"Associations\" SET \"OrganizationNumber\" = '556677-8899' WHERE \"Id\" = '{a.Association.Id}'");

        var ex = await Assert.ThrowsAsync<PostgresException>(() => ExecuteAsync(database, $"UPDATE \"Associations\" SET \"IsDemo\" = true WHERE \"Id\" = '{a.Association.Id}'"));

        Assert.Equal("23514", ex.SqlState);
        Assert.Equal("CK_Associations_Demo", ex.ConstraintName);
        await ExecuteAsync(database, $"UPDATE \"Associations\" SET \"IsDemo\" = true, \"OrganizationNumber\" = NULL WHERE \"Id\" = '{a.Association.Id}'");
    }

    [Fact]
    public async Task Organization_number_is_unique_but_many_may_lack_one()
    {
        var (database, a, b) = await SeedAsync();
        await using var _d = database;
        await ExecuteAsync(database, $"UPDATE \"Associations\" SET \"OrganizationNumber\" = '556677-8899' WHERE \"Id\" = '{a.Association.Id}'");

        var ex = await Assert.ThrowsAsync<PostgresException>(() => ExecuteAsync(database, $"UPDATE \"Associations\" SET \"OrganizationNumber\" = '556677-8899' WHERE \"Id\" = '{b.Association.Id}'"));

        Assert.Equal("23505", ex.SqlState);
        Assert.Equal("IX_Associations_OrganizationNumber", ex.ConstraintName);
        await ExecuteAsync(database, "UPDATE \"Associations\" SET \"OrganizationNumber\" = NULL");
        Assert.Equal(2, await CountAsync(database, "SELECT count(*) FROM \"Associations\" WHERE \"OrganizationNumber\" IS NULL"));
    }

    [Fact]
    public async Task An_association_has_at_most_one_subscription()
    {
        var (database, a, b) = await SeedAsync();
        await using var _d = database;
        await SaveAsync(database, db =>
        {
            db.Subscriptions.Add(Subscription.StartTrial(Guid.CreateVersion7(), a.Association.Id, Now));
            db.Subscriptions.Add(Subscription.StartTrial(Guid.CreateVersion7(), b.Association.Id, Now));
        });

        var ex = await SaveFailsAsync(database, db => db.Subscriptions.Add(Subscription.StartTrial(Guid.CreateVersion7(), a.Association.Id, Now)));

        Assert.Equal("23505", ex.SqlState);
        Assert.Equal("IX_Subscriptions_AssociationId", ex.ConstraintName);
    }

    [Fact]
    public async Task Subscription_status_is_checked()
    {
        var (database, a, _) = await SeedAsync();
        await using var _d = database;
        await SaveAsync(database, db => db.Subscriptions.Add(Subscription.StartTrial(Guid.CreateVersion7(), a.Association.Id, Now)));

        var ex = await Assert.ThrowsAsync<PostgresException>(() => ExecuteAsync(database, "UPDATE \"Subscriptions\" SET \"Status\" = 'Free'"));

        Assert.Equal("23514", ex.SqlState);
        Assert.Equal("CK_Subscriptions_Status", ex.ConstraintName);
        foreach (var status in new[] { "Trial", "Active", "PastDue", "Cancelled", "Expired" })
        {
            await ExecuteAsync(database, $"UPDATE \"Subscriptions\" SET \"Status\" = '{status}'");
        }
    }

    [Fact]
    public async Task Invitation_code_hash_has_32_bytes_and_is_unique()
    {
        var (database, a, _) = await SeedAsync();
        await using var _d = database;
        await SaveAsync(database, db => db.Invitations.Add(InvitationIn(a.Association.Id, a.Apartment.Id, a.User.Id, 1)));

        var length = await Assert.ThrowsAsync<PostgresException>(() => ExecuteAsync(database, "UPDATE \"Invitations\" SET \"CodeHash\" = substring(\"CodeHash\" from 2)"));
        var unique = await SaveFailsAsync(database, db => db.Invitations.Add(InvitationIn(a.Association.Id, a.Apartment.Id, a.User.Id, 1)));

        Assert.Equal("23514", length.SqlState);
        Assert.Equal("CK_Invitations_CodeHash", length.ConstraintName);
        Assert.Equal("23505", unique.SqlState);
        Assert.Equal("IX_Invitations_CodeHash", unique.ConstraintName);
    }

    [Theory]
    [InlineData("\"Role\" = 'Guest'")]
    [InlineData("\"GuestFrom\" = DATE '2026-12-10', \"GuestTo\" = DATE '2026-12-12', \"InvitedByUserId\" = \"Id\"")]
    [InlineData("\"Role\" = 'Guest', \"GuestFrom\" = DATE '2026-12-10', \"GuestTo\" = DATE '2026-12-12'")]
    [InlineData("\"Role\" = 'Guest', \"GuestFrom\" = DATE '2026-12-12', \"GuestTo\" = DATE '2026-12-10', \"InvitedByUserId\" = \"Id\"")]
    public async Task User_guest_check_stops_wrong_values(string set)
    {
        var (database, a, _) = await SeedAsync();
        await using var _d = database;

        var ex = await Assert.ThrowsAsync<PostgresException>(() => ExecuteAsync(database, $"UPDATE \"Users\" SET {set} WHERE \"Id\" = '{a.User.Id}'"));

        Assert.Equal("23514", ex.SqlState);
        Assert.Equal("CK_Users_Guest", ex.ConstraintName);
        await ExecuteAsync(database, $"UPDATE \"Users\" SET \"Role\" = 'Guest', \"GuestFrom\" = DATE '2026-12-10', \"GuestTo\" = DATE '2026-12-10', \"InvitedByUserId\" = \"Id\" WHERE \"Id\" = '{a.User.Id}'");
    }

    [Fact]
    public async Task User_role_is_checked()
    {
        var (database, a, _) = await SeedAsync();
        await using var _d = database;

        var ex = await Assert.ThrowsAsync<PostgresException>(() => ExecuteAsync(database, $"UPDATE \"Users\" SET \"Role\" = 'Admin' WHERE \"Id\" = '{a.User.Id}'"));

        Assert.Equal("23514", ex.SqlState);
        Assert.Equal("CK_Users_Role", ex.ConstraintName);
        await ExecuteAsync(database, $"UPDATE \"Users\" SET \"Role\" = 'Board' WHERE \"Id\" = '{a.User.Id}'");
    }

    [Theory]
    [InlineData("\"Role\" = 'Guest'")]
    [InlineData("\"GuestFrom\" = DATE '2026-12-10', \"GuestTo\" = DATE '2026-12-12'")]
    [InlineData("\"Role\" = 'Guest', \"GuestFrom\" = DATE '2026-12-12', \"GuestTo\" = DATE '2026-12-10'")]
    [InlineData("\"Role\" = 'Admin'")]
    public async Task Invitation_role_and_guest_checks_stop_wrong_values(string set)
    {
        var (database, a, _) = await SeedAsync();
        await using var _d = database;
        await SaveAsync(database, db => db.Invitations.Add(InvitationIn(a.Association.Id, a.Apartment.Id, a.User.Id, 1)));

        var ex = await Assert.ThrowsAsync<PostgresException>(() => ExecuteAsync(database, $"UPDATE \"Invitations\" SET {set}"));

        Assert.Equal("23514", ex.SqlState);
        Assert.Equal(set.Contains("Admin", StringComparison.Ordinal) ? "CK_Invitations_Role" : "CK_Invitations_Guest", ex.ConstraintName);
        await ExecuteAsync(database, "UPDATE \"Invitations\" SET \"Role\" = 'Guest', \"GuestFrom\" = DATE '2026-12-10', \"GuestTo\" = DATE '2026-12-10'");
    }

    [Theory]
    [InlineData("Resources", "\"Type\" = 'Gym'", "CK_Resources_Type")]
    [InlineData("Resources", "\"Capacity\" = 0", "CK_Resources_Capacity")]
    [InlineData("ResourceImages", "\"Width\" = 0", "CK_ResourceImages_Size")]
    [InlineData("ResourceImages", "\"Height\" = 0", "CK_ResourceImages_Size")]
    [InlineData("ResourceRules", "\"Parameters\" = '[]'::jsonb", "CK_ResourceRules_Parameters")]
    public async Task Resource_checks_stop_wrong_values(string table, string set, string constraint)
    {
        var (database, a, _) = await SeedAsync();
        await using var _d = database;
        await SaveAsync(database, db =>
        {
            db.Attach(a.Resource);
            a.Resource.AddImage(Guid.CreateVersion7(), "/a.jpg", "Bild", 1, 1, "image/png");
        });

        var ex = await Assert.ThrowsAsync<PostgresException>(() => ExecuteAsync(database, $"UPDATE \"{table}\" SET {set}"));

        Assert.Equal("23514", ex.SqlState);
        Assert.Equal(constraint, ex.ConstraintName);
    }

    private static Booking BookingIn(SeededAssociation s, DateTimeOffset start, DateTimeOffset end) =>
        Booking.Create(Guid.CreateVersion7(), s.Association.Id, s.Resource.Id, s.Apartment.Id, s.User.Id, start, end, false, Now);

    private static Invitation InvitationIn(Guid associationId, Guid apartmentId, Guid creatorId, byte hashSeed) =>
        Invitation.Create(Guid.CreateVersion7(), associationId, apartmentId, UserRole.Resident, Enumerable.Repeat(hashSeed, 32).ToArray(), creatorId, UserRole.Board, Now, Now.AddDays(7), null);

    private async Task<(TestDatabase Database, SeededAssociation A, SeededAssociation B)> SeedAsync()
    {
        var database = await fixture.CreateDatabaseAsync(Ct);
        await using var db = database.CreateContext();
        var (a, b) = await TestData.CreateTwoAssociationsAsync(db, Ct);
        return (database, a, b);
    }

    private static async Task SaveAsync(TestDatabase database, Action<GrannboDbContext> change)
    {
        await using var db = database.CreateContext();
        change(db);
        await db.SaveChangesAsync(Ct);
    }

    private static async Task<PostgresException> SaveFailsAsync(TestDatabase database, Action<GrannboDbContext> change)
    {
        var ex = await Assert.ThrowsAsync<DbUpdateException>(() => SaveAsync(database, change));
        return Assert.IsType<PostgresException>(ex.InnerException);
    }

    private static async Task ExecuteAsync(TestDatabase database, string sql)
    {
        await using var connection = new NpgsqlConnection(database.ConnectionString);
        await connection.OpenAsync(Ct);
        await using var command = new NpgsqlCommand(sql, connection);
        await command.ExecuteNonQueryAsync(Ct);
    }

    private static async Task<long> CountAsync(TestDatabase database, string sql)
    {
        await using var connection = new NpgsqlConnection(database.ConnectionString);
        await connection.OpenAsync(Ct);
        await using var command = new NpgsqlCommand(sql, connection);
        return (long)(await command.ExecuteScalarAsync(Ct))!;
    }
}
