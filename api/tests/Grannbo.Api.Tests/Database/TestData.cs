using Grannbo.Domain.Apartments;
using Grannbo.Domain.Associations;
using Grannbo.Domain.Resources;
using Grannbo.Domain.Users;
using Grannbo.Infrastructure.Persistence;

namespace Grannbo.Api.Tests.Database;

// Testdata direkt via GrannboDbContext (14.10): två föreningar, A och B, med samma lägenhetsnummer och
// lokalnamn, så att ett test inte kan klara sig på att namnen skiljer sig. Testlokalen har överlappande pass.
public static class TestData
{
    public const string ApartmentNumber = "1001";
    public const string ResourceName = "Testlokalen";
    public const string OverlappingSlots = """{"slots":[{"start":"10:00","end":"12:00"},{"start":"11:00","end":"13:00"}]}""";

    public static readonly DateTimeOffset CreatedAtUtc = new(2026, 12, 1, 9, 0, 0, TimeSpan.Zero);

    public static async Task<(SeededAssociation A, SeededAssociation B)> CreateTwoAssociationsAsync(GrannboDbContext db, CancellationToken ct)
    {
        var a = Add(db, "Brf A", "a");
        var b = Add(db, "Brf B", "b");
        await db.SaveChangesAsync(ct);
        return (a, b);
    }

    private static SeededAssociation Add(GrannboDbContext db, string name, string suffix)
    {
        var association = new Association(Guid.CreateVersion7(), name, false, null, CreatedAtUtc);
        var apartment = new Apartment(Guid.CreateVersion7(), association.Id, ApartmentNumber);
        var user = new User(Guid.CreateVersion7(), association.Id, apartment.Id, "Boende " + suffix, UserRole.Resident);
        var resource = new Resource(Guid.CreateVersion7(), association.Id, ResourceType.PartyRoom, ResourceName, "Lokal för test.", 10, "Alla dagar");
        resource.AddRule(Guid.CreateVersion7(), "FixedTimeSlots", OverlappingSlots);
        db.Associations.Add(association);
        db.Apartments.Add(apartment);
        db.Users.Add(user);
        db.Resources.Add(resource);
        return new SeededAssociation(association, apartment, user, resource);
    }
}

public sealed record SeededAssociation(Association Association, Apartment Apartment, User User, Resource Resource);
