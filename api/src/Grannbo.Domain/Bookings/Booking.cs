namespace Grannbo.Domain.Bookings;

public sealed class Booking
{
    private Booking(
        Guid id,
        Guid associationId,
        Guid resourceId,
        Guid apartmentId,
        Guid createdByUserId,
        DateTimeOffset startUtc,
        DateTimeOffset endUtc,
        BookingStatus status,
        DateTimeOffset createdAtUtc)
    {
        Id = id;
        AssociationId = associationId;
        ResourceId = resourceId;
        ApartmentId = apartmentId;
        CreatedByUserId = createdByUserId;
        StartUtc = startUtc;
        EndUtc = endUtc;
        Status = status;
        CreatedAtUtc = createdAtUtc;
    }

    public Guid Id { get; }

    public Guid AssociationId { get; }

    public Guid ResourceId { get; }

    public Guid ApartmentId { get; }

    public Guid CreatedByUserId { get; }

    public DateTimeOffset StartUtc { get; }

    public DateTimeOffset EndUtc { get; }

    public BookingStatus Status { get; private set; }

    public DateTimeOffset CreatedAtUtc { get; }

    public DateTimeOffset? CancelledAtUtc { get; private set; }

    public static Booking Create(
        Guid id,
        Guid associationId,
        Guid resourceId,
        Guid apartmentId,
        Guid createdByUserId,
        DateTimeOffset startUtc,
        DateTimeOffset endUtc,
        bool requiresApproval,
        DateTimeOffset createdAtUtc)
    {
        DomainGuard.NotEmpty(id, "Bokningens id får inte vara tomt.");
        DomainGuard.NotEmpty(associationId, "Föreningens id får inte vara tomt.");
        DomainGuard.NotEmpty(resourceId, "Lokalens id får inte vara tomt.");
        DomainGuard.NotEmpty(apartmentId, "Lägenhetens id får inte vara tomt.");
        DomainGuard.NotEmpty(createdByUserId, "Användarens id får inte vara tomt.");
        DomainGuard.Utc(startUtc);
        DomainGuard.Utc(endUtc);
        DomainGuard.Utc(createdAtUtc);
        if (endUtc <= startUtc)
        {
            throw new DomainException("Passets slut måste vara efter starten.");
        }

        var status = requiresApproval ? BookingStatus.Pending : BookingStatus.Confirmed;
        return new Booking(id, associationId, resourceId, apartmentId, createdByUserId, startUtc, endUtc, status, createdAtUtc);
    }

    public BookingStatus StatusAt(DateTimeOffset nowUtc)
    {
        DomainGuard.Utc(nowUtc);
        return Status == BookingStatus.Confirmed && EndUtc <= nowUtc ? BookingStatus.Completed : Status;
    }

    public void Cancel(DateTimeOffset nowUtc)
    {
        var status = StatusAt(nowUtc);
        if (status is not (BookingStatus.Pending or BookingStatus.Confirmed))
        {
            throw new DomainException("Bara en väntande eller bekräftad bokning kan avbokas.");
        }

        Status = BookingStatus.Cancelled;
        CancelledAtUtc = nowUtc;
    }
}
