namespace Grannbo.Domain.Apartments;

public sealed class Apartment
{
    public Apartment(Guid id, Guid associationId, string number)
    {
        DomainGuard.NotEmpty(id, "Lägenhetens id får inte vara tomt.");
        DomainGuard.NotEmpty(associationId, "Föreningens id får inte vara tomt.");
        DomainGuard.Text(number, 20, "Lägenhetsnumret får inte vara tomt.", "Lägenhetsnumret får vara högst 20 tecken.");
        Id = id;
        AssociationId = associationId;
        Number = number;
    }

    public Guid Id { get; }

    public Guid AssociationId { get; }

    public string Number { get; }
}
