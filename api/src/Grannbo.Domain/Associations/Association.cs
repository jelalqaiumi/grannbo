using System.Text.RegularExpressions;

namespace Grannbo.Domain.Associations;

public sealed class Association
{
    private static readonly Regex OrganizationNumberFormat = new(@"\A[0-9]{6}-[0-9]{4}\z");

    public Association(Guid id, string name, bool isDemo, string? organizationNumber, DateTimeOffset createdAtUtc)
    {
        DomainGuard.NotEmpty(id, "Föreningens id får inte vara tomt.");
        DomainGuard.Text(name, 200, "Föreningens namn får inte vara tomt.", "Föreningens namn får vara högst 200 tecken.");
        if (isDemo && organizationNumber is not null)
        {
            throw new DomainException("En demoförening har inget organisationsnummer.");
        }

        if (organizationNumber is not null && !IsValidOrganizationNumber(organizationNumber))
        {
            throw new DomainException("Organisationsnumret måste ha formen NNNNNN-NNNN och en giltig kontrollsiffra.");
        }

        DomainGuard.Utc(createdAtUtc);
        Id = id;
        Name = name;
        IsDemo = isDemo;
        OrganizationNumber = organizationNumber;
        CreatedAtUtc = createdAtUtc;
    }

    public Guid Id { get; }

    public string Name { get; }

    public bool IsDemo { get; }

    public string? OrganizationNumber { get; }

    public DateTimeOffset CreatedAtUtc { get; }

    public Guid? RegisteredByUserId { get; private set; }

    public DateTimeOffset? VerifiedAtUtc { get; private set; }

    public void SetRegisteredBy(Guid userId)
    {
        DomainGuard.NotEmpty(userId, "Användarens id får inte vara tomt.");
        if (RegisteredByUserId is not null)
        {
            throw new DomainException("Föreningen har redan en registrerande användare.");
        }

        RegisteredByUserId = userId;
    }

    public void MarkVerified(DateTimeOffset nowUtc)
    {
        DomainGuard.Utc(nowUtc);
        if (VerifiedAtUtc is not null)
        {
            throw new DomainException("Föreningen är redan verifierad.");
        }

        VerifiedAtUtc = nowUtc;
    }

    private static bool IsValidOrganizationNumber(string value)
    {
        if (!OrganizationNumberFormat.IsMatch(value))
        {
            return false;
        }

        var digits = value.Replace("-", string.Empty, StringComparison.Ordinal);
        var sum = 0;
        for (var i = 0; i < digits.Length; i++)
        {
            var product = (digits[i] - '0') * (i % 2 == 0 ? 2 : 1);
            sum += product / 10 + product % 10;
        }

        return sum % 10 == 0;
    }
}
