namespace Grannbo.Domain.Users;

public sealed class User
{
    private DateOnly? _guestFrom;
    private DateOnly? _guestTo;

    // Bara för EF Core.
    private User()
    {
        DisplayName = null!;
    }

    public User(
        Guid id,
        Guid associationId,
        Guid apartmentId,
        string displayName,
        UserRole role,
        GuestPeriod? guestPeriod = null,
        Guid? invitedByUserId = null)
    {
        DomainGuard.NotEmpty(id, "Användarens id får inte vara tomt.");
        DomainGuard.NotEmpty(associationId, "Föreningens id får inte vara tomt.");
        DomainGuard.NotEmpty(apartmentId, "Användaren måste höra till en lägenhet.");
        DomainGuard.Text(displayName, 100, "Användarens namn får inte vara tomt.", "Användarens namn får vara högst 100 tecken.");
        if (!Enum.IsDefined(role))
        {
            throw new DomainException("Okänd roll.");
        }

        var isGuest = role == UserRole.Guest;
        if (isGuest != (guestPeriod is not null) || isGuest != (invitedByUserId is not null))
        {
            throw new DomainException("En gäst måste ha en tid och en värd, och bara en gäst får ha dem.");
        }

        if (invitedByUserId == Guid.Empty)
        {
            throw new DomainException("Värdens id får inte vara tomt.");
        }

        if (guestPeriod is not null)
        {
            EnsureOrdered(guestPeriod);
        }

        Id = id;
        AssociationId = associationId;
        ApartmentId = apartmentId;
        DisplayName = displayName;
        Role = role;
        _guestFrom = guestPeriod?.From;
        _guestTo = guestPeriod?.To;
        InvitedByUserId = invitedByUserId;
    }

    public Guid Id { get; }

    public Guid AssociationId { get; }

    public Guid ApartmentId { get; }

    public string DisplayName { get; }

    public UserRole Role { get; }

    public GuestPeriod? GuestPeriod => _guestFrom is { } from ? new GuestPeriod(from, _guestTo!.Value) : null;

    public Guid? InvitedByUserId { get; }

    public void SetGuestPeriod(GuestPeriod period)
    {
        if (period is null)
        {
            throw new DomainException("Gästens tid saknas.");
        }

        if (Role != UserRole.Guest)
        {
            throw new DomainException("Bara en gäst har en tid.");
        }

        EnsureOrdered(period);
        _guestFrom = period.From;
        _guestTo = period.To;
    }

    public bool IsGuestActiveOn(DateOnly localDate) =>
        Role != UserRole.Guest || (GuestPeriod!.From <= localDate && localDate <= GuestPeriod.To);

    private static void EnsureOrdered(GuestPeriod period)
    {
        if (period.To < period.From)
        {
            throw new DomainException("Gästens tid måste sluta samma dag eller efter att den börjar.");
        }
    }
}
