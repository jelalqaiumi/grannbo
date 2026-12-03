using System.Text.Json;
using Grannbo.Domain.Apartments;
using Grannbo.Domain.Associations;
using Grannbo.Domain.Resources;
using Grannbo.Domain.Users;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Xunit;

namespace Grannbo.Api.Tests.Database;

// Schemat efter InitialCreate (14.3): tabeller, kolumner, exakt mängden namn, längdvillkoren och jsonb.
[Collection("Postgres")]
public sealed class MigrationTests(PostgresFixture fixture)
{
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    private const string Accent = "e\u0301";
    private const string Flag = "\U0001F1F8\U0001F1EA";
    private const string Family = "\U0001F468\u200D\U0001F469\u200D\U0001F467\u200D\U0001F466";

    // Tabell.Kolumn typ (null?), ur tabellen i 14.3; varchar med längd.
    private static readonly string[] ExpectedColumns =
    [
        "Apartments.AssociationId uuid NOT NULL",
        "Apartments.Id uuid NOT NULL",
        "Apartments.Number text NOT NULL",
        "Associations.CreatedAtUtc timestamp with time zone NOT NULL",
        "Associations.Id uuid NOT NULL",
        "Associations.IsDemo boolean NOT NULL",
        "Associations.Name text NOT NULL",
        "Associations.OrganizationNumber character varying(11) NULL",
        "Associations.RegisteredByUserId uuid NULL",
        "Associations.VerifiedAtUtc timestamp with time zone NULL",
        "Bookings.ApartmentId uuid NOT NULL",
        "Bookings.AssociationId uuid NOT NULL",
        "Bookings.CancelledAtUtc timestamp with time zone NULL",
        "Bookings.CreatedAtUtc timestamp with time zone NOT NULL",
        "Bookings.CreatedByUserId uuid NOT NULL",
        "Bookings.EndUtc timestamp with time zone NOT NULL",
        "Bookings.Id uuid NOT NULL",
        "Bookings.ResourceId uuid NOT NULL",
        "Bookings.StartUtc timestamp with time zone NOT NULL",
        "Bookings.Status text NOT NULL",
        "Invitations.ApartmentId uuid NOT NULL",
        "Invitations.AssociationId uuid NOT NULL",
        "Invitations.CodeHash bytea NOT NULL",
        "Invitations.CreatedAtUtc timestamp with time zone NOT NULL",
        "Invitations.CreatedByUserId uuid NOT NULL",
        "Invitations.ExpiresAtUtc timestamp with time zone NOT NULL",
        "Invitations.GuestFrom date NULL",
        "Invitations.GuestTo date NULL",
        "Invitations.Id uuid NOT NULL",
        "Invitations.RevokedAtUtc timestamp with time zone NULL",
        "Invitations.Role text NOT NULL",
        "Invitations.UsedAtUtc timestamp with time zone NULL",
        "Invitations.UsedByUserId uuid NULL",
        "ResourceImages.AltText text NOT NULL",
        "ResourceImages.ContentType character varying(100) NOT NULL",
        "ResourceImages.Height integer NOT NULL",
        "ResourceImages.Id uuid NOT NULL",
        "ResourceImages.Position integer NOT NULL",
        "ResourceImages.ResourceId uuid NOT NULL",
        "ResourceImages.Url text NOT NULL",
        "ResourceImages.Width integer NOT NULL",
        "ResourceRules.Id uuid NOT NULL",
        "ResourceRules.Parameters jsonb NOT NULL",
        "ResourceRules.Position integer NOT NULL",
        "ResourceRules.ResourceId uuid NOT NULL",
        "ResourceRules.RuleType text NOT NULL",
        "Resources.AssociationId uuid NOT NULL",
        "Resources.Capacity integer NOT NULL",
        "Resources.Description text NOT NULL",
        "Resources.Id uuid NOT NULL",
        "Resources.Name text NOT NULL",
        "Resources.OpeningHours text NOT NULL",
        "Resources.Type text NOT NULL",
        "Subscriptions.AssociationId uuid NOT NULL",
        "Subscriptions.CancelledAtUtc timestamp with time zone NULL",
        "Subscriptions.CurrentPeriodEndsAtUtc timestamp with time zone NULL",
        "Subscriptions.Id uuid NOT NULL",
        "Subscriptions.PlanCode character varying(50) NULL",
        "Subscriptions.StartedAtUtc timestamp with time zone NOT NULL",
        "Subscriptions.Status text NOT NULL",
        "Subscriptions.TrialEndsAtUtc timestamp with time zone NULL",
        "Users.ApartmentId uuid NOT NULL",
        "Users.AssociationId uuid NOT NULL",
        "Users.DisplayName text NOT NULL",
        "Users.GuestFrom date NULL",
        "Users.GuestTo date NULL",
        "Users.Id uuid NOT NULL",
        "Users.InvitedByUserId uuid NULL",
        "Users.Role text NOT NULL",
    ];

    // Exakt mängden index, villkor och nycklar: tabellen i 14.3 och stycket "Namn som tabellen inte skriver ut".
    private static readonly string[] ExpectedNames =
    [
        "AK_Apartments_Id_AssociationId",
        "AK_Resources_Id_AssociationId",
        "AK_Users_Id_AssociationId",
        "CK_Apartments_Number_Length",
        "CK_Associations_Demo",
        "CK_Associations_Name_Length",
        "CK_Bookings_Period",
        "CK_Bookings_Status",
        "CK_Invitations_CodeHash",
        "CK_Invitations_Guest",
        "CK_Invitations_Role",
        "CK_ResourceImages_AltText_Length",
        "CK_ResourceImages_Size",
        "CK_ResourceImages_Url_Length",
        "CK_ResourceRules_Parameters",
        "CK_ResourceRules_RuleType_Length",
        "CK_Resources_Capacity",
        "CK_Resources_Description_Length",
        "CK_Resources_Name_Length",
        "CK_Resources_OpeningHours_Length",
        "CK_Resources_Type",
        "CK_Subscriptions_Status",
        "CK_Users_DisplayName_Length",
        "CK_Users_Guest",
        "CK_Users_Role",
        "EX_Bookings_ResourceId_Period_Active",
        "FK_Apartments_Associations_AssociationId",
        "FK_Associations_Users_RegisteredByUserId_Id",
        "FK_Bookings_Apartments_ApartmentId_AssociationId",
        "FK_Bookings_Associations_AssociationId",
        "FK_Bookings_Resources_ResourceId_AssociationId",
        "FK_Bookings_Users_CreatedByUserId_AssociationId",
        "FK_Invitations_Apartments_ApartmentId_AssociationId",
        "FK_Invitations_Associations_AssociationId",
        "FK_Invitations_Users_CreatedByUserId_AssociationId",
        "FK_Invitations_Users_UsedByUserId_AssociationId",
        "FK_ResourceImages_Resources_ResourceId",
        "FK_ResourceRules_Resources_ResourceId",
        "FK_Resources_Associations_AssociationId",
        "FK_Subscriptions_Associations_AssociationId",
        "FK_Users_Apartments_ApartmentId_AssociationId",
        "FK_Users_Associations_AssociationId",
        "FK_Users_Users_InvitedByUserId_AssociationId",
        "IX_Apartments_AssociationId_Number",
        "IX_Associations_OrganizationNumber",
        "IX_Associations_RegisteredByUserId_Id",
        "IX_Bookings_ApartmentId_AssociationId",
        "IX_Bookings_AssociationId_ApartmentId_StartUtc",
        "IX_Bookings_CreatedByUserId_AssociationId",
        "IX_Bookings_ResourceId_AssociationId",
        "IX_Bookings_ResourceId_StartUtc_Active",
        "IX_Invitations_ApartmentId_AssociationId",
        "IX_Invitations_AssociationId",
        "IX_Invitations_CodeHash",
        "IX_Invitations_CreatedByUserId_AssociationId",
        "IX_Invitations_UsedByUserId_AssociationId",
        "IX_ResourceImages_ResourceId_Position",
        "IX_ResourceRules_ResourceId_Position",
        "IX_Resources_AssociationId",
        "IX_Subscriptions_AssociationId",
        "IX_Users_ApartmentId_AssociationId",
        "IX_Users_AssociationId",
        "IX_Users_InvitedByUserId_AssociationId",
        "PK_Apartments",
        "PK_Associations",
        "PK_Bookings",
        "PK_Invitations",
        "PK_ResourceImages",
        "PK_ResourceRules",
        "PK_Resources",
        "PK_Subscriptions",
        "PK_Users",
    ];

    // Textkolumnerna med längdgräns (D160): tabell, kolumn och 10 × n.
    public static TheoryData<string, string, int> LengthColumns => new()
    {
        { "Associations", "Name", 2000 },
        { "Apartments", "Number", 200 },
        { "Users", "DisplayName", 1000 },
        { "Resources", "Name", 1000 },
        { "Resources", "Description", 20000 },
        { "Resources", "OpeningHours", 2000 },
        { "ResourceImages", "Url", 20480 },
        { "ResourceImages", "AltText", 3000 },
        { "ResourceRules", "RuleType", 500 },
    };

    [Fact]
    public async Task Only_InitialCreate_is_applied()
    {
        await using var database = await fixture.CreateDatabaseAsync(Ct);
        await using var db = database.CreateContext();

        var applied = (await db.Database.GetAppliedMigrationsAsync(Ct)).ToArray();

        Assert.Single(applied);
        Assert.EndsWith("_InitialCreate", applied[0], StringComparison.Ordinal);
        Assert.Empty(await db.Database.GetPendingMigrationsAsync(Ct));
    }

    [Fact]
    public async Task Tables_and_columns_are_exactly_those_in_14_3()
    {
        await using var database = await fixture.CreateDatabaseAsync(Ct);

        var columns = await QueryStringsAsync(
            database,
            """
            SELECT c.table_name || '.' || c.column_name || ' ' ||
                   CASE WHEN c.data_type = 'character varying' THEN 'character varying(' || c.character_maximum_length || ')' ELSE c.data_type END ||
                   CASE WHEN c.is_nullable = 'YES' THEN ' NULL' ELSE ' NOT NULL' END
            FROM information_schema.columns c
            WHERE c.table_schema = 'public' AND c.table_name <> '__EFMigrationsHistory'
            """);

        Assert.Equal(ExpectedColumns.Order(StringComparer.Ordinal), columns.Order(StringComparer.Ordinal));
    }

    [Fact]
    public async Task Indexes_constraints_and_keys_are_exactly_the_names_in_14_3()
    {
        await using var database = await fixture.CreateDatabaseAsync(Ct);

        var names = await QueryStringsAsync(
            database,
            """
            SELECT conname FROM pg_constraint c JOIN pg_namespace n ON n.oid = c.connamespace
            WHERE n.nspname = 'public' AND c.conrelid <> '"__EFMigrationsHistory"'::regclass
            UNION
            SELECT indexname FROM pg_indexes WHERE schemaname = 'public' AND tablename <> '__EFMigrationsHistory'
            """);

        Assert.Equal(ExpectedNames.Order(StringComparer.Ordinal), names.Distinct().Order(StringComparer.Ordinal));
    }

    [Fact]
    public async Task The_btree_gist_extension_and_the_delete_rules_are_in_place()
    {
        await using var database = await fixture.CreateDatabaseAsync(Ct);

        Assert.Equal(["btree_gist"], await QueryStringsAsync(database, "SELECT extname FROM pg_extension WHERE extname = 'btree_gist'"));
        var cascade = await QueryStringsAsync(database, "SELECT conname FROM pg_constraint WHERE contype = 'f' AND confdeltype = 'c'");
        Assert.Equal(["FK_ResourceImages_Resources_ResourceId", "FK_ResourceRules_Resources_ResourceId"], cascade.Order(StringComparer.Ordinal));
        var other = await QueryStringsAsync(database, "SELECT DISTINCT confdeltype::text FROM pg_constraint WHERE contype = 'f' AND confdeltype <> 'c'");
        Assert.Equal(["r"], other);
    }

    [Theory]
    [MemberData(nameof(LengthColumns))]
    public async Task Length_columns_are_text_with_their_check(string table, string column, int limit)
    {
        await using var database = await fixture.CreateDatabaseAsync(Ct);

        var type = await QueryStringsAsync(database, $"SELECT data_type FROM information_schema.columns WHERE table_name = '{table}' AND column_name = '{column}'");
        var check = await QueryStringsAsync(database, $"SELECT pg_get_constraintdef(oid) FROM pg_constraint WHERE conname = 'CK_{table}_{column}_Length'");

        Assert.Equal(["text"], type);
        Assert.Equal([$"CHECK ((char_length(\"{column}\") <= {limit}))"], check);
    }

    [Theory]
    [MemberData(nameof(LengthColumns))]
    public async Task A_text_one_code_point_over_the_check_is_rejected_by_the_database(string table, string column, int limit)
    {
        await using var database = await fixture.CreateDatabaseAsync(Ct);
        await SeedMaximalRowsAsync(database, "a", 1);

        var ex = await Assert.ThrowsAsync<PostgresException>(() => ExecuteAsync(database, $"UPDATE \"{table}\" SET \"{column}\" = repeat('a', {limit + 1})"));

        Assert.Equal("23514", ex.SqlState);
        Assert.Equal($"CK_{table}_{column}_Length", ex.ConstraintName);
        await ExecuteAsync(database, $"UPDATE \"{table}\" SET \"{column}\" = repeat('a', {limit})");
    }

    [Theory]
    [InlineData("accent")]
    [InlineData("flagga")]
    [InlineData("familj")]
    public async Task Every_limit_text_that_the_domain_accepts_is_stored_unchanged(string sort)
    {
        await using var database = await fixture.CreateDatabaseAsync(Ct);

        var (unit, perUnit) = sort switch
        {
            "accent" => (Accent, 1),
            "flagga" => (Flag, 1),
            _ => (Family, 11),
        };
        var seeded = await SeedMaximalRowsAsync(database, unit, perUnit);

        await using var db = database.CreateContext();
        var association = await db.Associations.SingleAsync(Ct);
        var apartment = await db.Apartments.SingleAsync(Ct);
        var user = await db.Users.SingleAsync(Ct);
        var resource = await db.Resources.Include(r => r.Images).Include(r => r.Rules).SingleAsync(Ct);
        Assert.Equal(seeded.Association.Name, association.Name);
        Assert.Equal(seeded.Apartment.Number, apartment.Number);
        Assert.Equal(seeded.User.DisplayName, user.DisplayName);
        Assert.Equal(seeded.Resource.Name, resource.Name);
        Assert.Equal(seeded.Resource.Description, resource.Description);
        Assert.Equal(seeded.Resource.OpeningHours, resource.OpeningHours);
        Assert.Equal(seeded.Resource.Images[0].Url, resource.Images[0].Url);
        Assert.Equal(seeded.Resource.Images[0].AltText, resource.Images[0].AltText);
        Assert.Equal(seeded.Resource.Rules[0].RuleType, resource.Rules[0].RuleType);
    }

    [Fact]
    public async Task Rule_parameters_with_numbers_of_30_characters_and_a_raw_emoji_are_stored_unchanged()
    {
        await using var database = await fixture.CreateDatabaseAsync(Ct);
        string[] numbers = ["123456789012345678901234567890", "-12345678901234567890123456789", "0.1234567890123456789012345678"];
        var emoji = char.ConvertFromUtf32(0x1F600);
        var resourceId = Guid.CreateVersion7();
        await using (var db = database.CreateContext())
        {
            var (a, _) = await TestData.CreateTwoAssociationsAsync(db, Ct);
            var resource = new Resource(resourceId, a.Association.Id, ResourceType.Sauna, "Bastun", "Bastu.", 4, "Kvällar");
            foreach (var number in numbers)
            {
                resource.AddRule(Guid.CreateVersion7(), "Tal", "{\"a\":" + number + "}");
            }

            resource.AddRule(Guid.CreateVersion7(), "Emoji", "{\"a\":\"" + emoji + "\"}");
            db.Resources.Add(resource);
            await db.SaveChangesAsync(Ct);
        }

        await using var read = database.CreateContext();
        var rules = (await read.Resources.Include(r => r.Rules).SingleAsync(r => r.Id == resourceId, Ct)).Rules.OrderBy(r => r.Position).ToArray();
        Assert.Equal(numbers, rules.Take(3).Select(r => RawA(r.Parameters)));
        Assert.Equal(emoji, JsonDocument.Parse(rules[3].Parameters).RootElement.GetProperty("a").GetString());
    }

    [Theory]
    [InlineData("{\"a\":1e1000000}", "22003")]
    [InlineData("{\"a\":\"\\u0000\"}", "22P05")]
    [InlineData("{\"\\u0000\":1}", "22P05")]
    [InlineData("{\"a\":\"\\uD800\"}", "22P02")]
    public async Task Jsonb_rejects_what_the_domain_rejects_when_written_past_the_domain(string json, string sqlState)
    {
        await using var database = await fixture.CreateDatabaseAsync(Ct);
        await SeedMaximalRowsAsync(database, "a", 1);

        var ex = await Assert.ThrowsAsync<PostgresException>(() => ExecuteAsync(database, "UPDATE \"ResourceRules\" SET \"Parameters\" = @p::jsonb", json));

        Assert.Equal(sqlState, ex.SqlState);
    }

    private static string RawA(string json)
    {
        using var document = JsonDocument.Parse(json);
        return document.RootElement.GetProperty("a").GetRawText();
    }

    private static string Text(string unit, int perUnit, int limit, string prefix = "")
    {
        var count = perUnit == 1 ? limit - prefix.Length : (10 * limit - prefix.Length) / 11;
        return prefix + string.Concat(Enumerable.Repeat(unit, count));
    }

    // En rad per tabell med en text i varje längdkolumn på domänens gräns n, byggd av unit.
    private static async Task<SeededAssociation> SeedMaximalRowsAsync(TestDatabase database, string unit, int perUnit)
    {
        await using var db = database.CreateContext();
        var association = new Association(Guid.CreateVersion7(), Text(unit, perUnit, 200), false, null, TestData.CreatedAtUtc);
        var apartment = new Apartment(Guid.CreateVersion7(), association.Id, Text(unit, perUnit, 20));
        var user = new User(Guid.CreateVersion7(), association.Id, apartment.Id, Text(unit, perUnit, 100), UserRole.Resident);
        var resource = new Resource(
            Guid.CreateVersion7(),
            association.Id,
            ResourceType.Laundry,
            Text(unit, perUnit, 100),
            Text(unit, perUnit, 2000),
            2,
            Text(unit, perUnit, 200));
        resource.AddImage(Guid.CreateVersion7(), Text(unit, perUnit, 2048, "https://x/"), Text(unit, perUnit, 300), 1, 1, "image/png");
        resource.AddRule(Guid.CreateVersion7(), Text(unit, perUnit, 50), "{}");
        db.Associations.Add(association);
        db.Apartments.Add(apartment);
        db.Users.Add(user);
        db.Resources.Add(resource);
        await db.SaveChangesAsync(Ct);
        return new SeededAssociation(association, apartment, user, resource);
    }

    private static async Task<string[]> QueryStringsAsync(TestDatabase database, string sql)
    {
        await using var connection = new NpgsqlConnection(database.ConnectionString);
        await connection.OpenAsync(Ct);
        await using var command = new NpgsqlCommand(sql, connection);
        await using var reader = await command.ExecuteReaderAsync(Ct);
        var result = new List<string>();
        while (await reader.ReadAsync(Ct))
        {
            result.Add(reader.GetString(0));
        }

        return [.. result];
    }

    private static async Task ExecuteAsync(TestDatabase database, string sql, string? parameter = null)
    {
        await using var connection = new NpgsqlConnection(database.ConnectionString);
        await connection.OpenAsync(Ct);
        await using var command = new NpgsqlCommand(sql, connection);
        if (parameter is not null)
        {
            command.Parameters.AddWithValue("p", parameter);
        }

        await command.ExecuteNonQueryAsync(Ct);
    }
}
