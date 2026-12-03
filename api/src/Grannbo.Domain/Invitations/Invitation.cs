using Grannbo.Domain.Users;

namespace Grannbo.Domain.Invitations;

public sealed class Invitation
{
    private DateOnly? _guestFrom;
    private DateOnly? _guestTo;

    // Bara för EF Core.
    private Invitation()
    {
        CodeHash = null!;
    }

    private Invitation(
        Guid id,
        Guid associationId,
        Guid apartmentId,
        UserRole role,
        byte[] codeHash,
        Guid createdByUserId,
        DateTimeOffset createdAtUtc,
        DateTimeOffset expiresAtUtc,
        GuestPeriod? guestPeriod)
    {
        Id = id;
        AssociationId = associationId;
        ApartmentId = apartmentId;
        Role = role;
        CodeHash = codeHash;
        CreatedByUserId = createdByUserId;
        CreatedAtUtc = createdAtUtc;
        ExpiresAtUtc = expiresAtUtc;
        _guestFrom = guestPeriod?.From;
        _guestTo = guestPeriod?.To;
    }

    public Guid Id { get; }

    public Guid AssociationId { get; }

    public Guid ApartmentId { get; }

    public UserRole Role { get; }

    public GuestPeriod? GuestPeriod => _guestFrom is { } from ? new GuestPeriod(from, _guestTo!.Value) : null;

    public byte[] CodeHash { get; }

    public Guid CreatedByUserId { get; }

    public DateTimeOffset CreatedAtUtc { get; }

    public DateTimeOffset ExpiresAtUtc { get; }

    public DateTimeOffset? UsedAtUtc { get; }

    public Guid? UsedByUserId { get; }

    public DateTimeOffset? RevokedAtUtc { get; }

    public static Invitation Create(
        Guid id,
        Guid associationId,
        Guid apartmentId,
        UserRole role,
        byte[] codeHash,
        Guid createdByUserId,
        UserRole createdByRole,
        DateTimeOffset createdAtUtc,
        DateTimeOffset expiresAtUtc,
        GuestPeriod? guestPeriod)
    {
        DomainGuard.NotEmpty(id, "Inbjudans id får inte vara tomt.");
        DomainGuard.NotEmpty(associationId, "Föreningens id får inte vara tomt.");
        DomainGuard.NotEmpty(apartmentId, "Lägenhetens id får inte vara tomt.");
        DomainGuard.NotEmpty(createdByUserId, "Användarens id får inte vara tomt.");
        if (!Enum.IsDefined(role) || !Enum.IsDefined(createdByRole))
        {
            throw new DomainException("Okänd roll.");
        }

        if (createdByRole == UserRole.Guest)
        {
            throw new DomainException("En gäst kan inte bjuda in någon.");
        }

        if (codeHash is null || codeHash.Length != 32)
        {
            throw new DomainException("Inbjudans kod måste vara en hash på 32 byte.");
        }

        DomainGuard.Utc(createdAtUtc);
        DomainGuard.Utc(expiresAtUtc);
        if (expiresAtUtc <= createdAtUtc)
        {
            throw new DomainException("Inbjudan måste gälla efter att den skapats.");
        }

        if ((role == UserRole.Guest) != (guestPeriod is not null))
        {
            throw new DomainException("En gästinbjudan måste ha en tid, och bara en gästinbjudan får ha en.");
        }

        if (guestPeriod is not null && guestPeriod.To < guestPeriod.From)
        {
            throw new DomainException("Gästens tid måste sluta samma dag eller efter att den börjar.");
        }

        return new Invitation(id, associationId, apartmentId, role, codeHash, createdByUserId, createdAtUtc, expiresAtUtc, guestPeriod);
    }

    public void EnsureUsable(DateTimeOffset nowUtc)
    {
        DomainGuard.Utc(nowUtc);
        if (nowUtc >= ExpiresAtUtc)
        {
            throw new DomainException("Inbjudan har gått ut.");
        }
    }
}
