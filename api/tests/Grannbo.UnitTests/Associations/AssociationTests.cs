using Grannbo.Domain.Associations;
using Grannbo.UnitTests.Shared;
using Xunit;

namespace Grannbo.UnitTests.Associations;

public sealed class AssociationTests
{
    private static readonly Guid Id = Guid.Parse("a1000000-0000-4000-8000-000000000001");
    private static readonly Guid UserId = Guid.Parse("a2000000-0000-4000-8000-000000000002");
    private static readonly DateTimeOffset Created = new(2026, 12, 1, 10, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset Later = new(2026, 12, 3, 8, 30, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset NotUtc = new(2026, 12, 1, 12, 0, 0, TimeSpan.FromHours(1));

    public static TheoryData<string, string, bool> NameLengths => TextLengthCases.For(200);

    [Fact]
    public void Creates_an_association_with_all_fields()
    {
        var association = new Association(Id, "Brf Eken", false, "556677-8899", Created);

        Assert.Equal(Id, association.Id);
        Assert.Equal("Brf Eken", association.Name);
        Assert.False(association.IsDemo);
        Assert.Equal("556677-8899", association.OrganizationNumber);
        Assert.Equal(Created, association.CreatedAtUtc);
        Assert.Null(association.RegisteredByUserId);
        Assert.Null(association.VerifiedAtUtc);
    }

    [Fact]
    public void Creates_a_demo_association_without_organization_number()
    {
        var association = new Association(Id, "Brf Solgläntan", true, null, Created);

        Assert.True(association.IsDemo);
        Assert.Null(association.OrganizationNumber);
    }

    [Fact]
    public void Creates_an_association_without_organization_number_that_is_not_demo()
    {
        var association = new Association(Id, "Brf Eken", false, null, Created);

        Assert.Null(association.OrganizationNumber);
    }

    [Fact]
    public void Empty_id_is_rejected_before_the_other_fields()
    {
        DomainAssert.Rejected(() => new Association(Guid.Empty, "", true, "x", NotUtc), "Föreningens id får inte vara tomt.");
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("  ")]
    public void Empty_name_is_rejected(string? name)
    {
        DomainAssert.Rejected(() => new Association(Id, name!, false, null, Created), "Föreningens namn får inte vara tomt.");
    }

    [Theory]
    [MemberData(nameof(NameLengths))]
    public void Name_length_is_counted_in_text_elements_and_utf16_units(string label, string name, bool accepted)
    {
        Assert.NotEmpty(label);
        if (accepted)
        {
            Assert.Equal(name, new Association(Id, name, false, null, Created).Name);
        }
        else
        {
            DomainAssert.Rejected(() => new Association(Id, name, false, null, Created), "Föreningens namn får vara högst 200 tecken.");
        }
    }

    [Fact]
    public void Demo_with_organization_number_is_rejected()
    {
        DomainAssert.Rejected(() => new Association(Id, "Brf Eken", true, "556677-8899", Created), "En demoförening har inget organisationsnummer.");
    }

    [Theory]
    [InlineData("556677-8899")]
    [InlineData("202100-5489")]
    [InlineData("959595-9595")]
    [InlineData("500000-0009")]
    [InlineData("900000-0001")]
    [InlineData("123456-7897")]
    [InlineData("987654-3217")]
    [InlineData("000000-0000")]
    [InlineData("100000-0008")]
    public void Valid_organization_numbers_are_accepted(string number)
    {
        Assert.Equal(number, new Association(Id, "Brf Eken", false, number, Created).OrganizationNumber);
    }

    [Theory]
    [InlineData("556677-8898")]
    [InlineData("556677-8890")]
    [InlineData("202100-5488")]
    [InlineData("959595-9594")]
    [InlineData("500000-0000")]
    [InlineData("900000-0002")]
    [InlineData("123456-7898")]
    [InlineData("987654-3216")]
    [InlineData("5566778899")]
    [InlineData("556677-889")]
    [InlineData("556677-88990")]
    [InlineData("55667-78899")]
    [InlineData("a56677-8899")]
    [InlineData("556677 8899")]
    [InlineData("")]
    [InlineData("100000-0007")]
    [InlineData("000000-0000\n")]
    [InlineData("0000000000")]
    [InlineData("\u0660\u0660\u0660\u0660\u0660\u0660-0000")]
    public void Invalid_organization_numbers_are_rejected(string number)
    {
        DomainAssert.Rejected(
            () => new Association(Id, "Brf Eken", false, number, Created),
            "Organisationsnumret måste ha formen NNNNNN-NNNN och en giltig kontrollsiffra.");
    }

    [Fact]
    public void Created_time_must_be_utc()
    {
        DomainAssert.Rejected(() => new Association(Id, "Brf Eken", false, "556677-8899", NotUtc), "Tiden måste anges i UTC.");
    }

    [Fact]
    public void SetRegisteredBy_sets_the_user_once()
    {
        var association = new Association(Id, "Brf Eken", false, "556677-8899", Created);

        association.SetRegisteredBy(UserId);

        Assert.Equal(UserId, association.RegisteredByUserId);
        DomainAssert.Rejected(() => association.SetRegisteredBy(Guid.Parse("a3000000-0000-4000-8000-000000000003")), "Föreningen har redan en registrerande användare.");
        Assert.Equal(UserId, association.RegisteredByUserId);
    }

    [Fact]
    public void SetRegisteredBy_rejects_empty_id_also_when_already_set()
    {
        var association = new Association(Id, "Brf Eken", false, "556677-8899", Created);
        DomainAssert.Rejected(() => association.SetRegisteredBy(Guid.Empty), "Användarens id får inte vara tomt.");
        Assert.Null(association.RegisteredByUserId);

        association.SetRegisteredBy(UserId);
        DomainAssert.Rejected(() => association.SetRegisteredBy(Guid.Empty), "Användarens id får inte vara tomt.");
    }

    [Fact]
    public void MarkVerified_sets_the_time_once()
    {
        var association = new Association(Id, "Brf Eken", false, "556677-8899", Created);

        association.MarkVerified(Later);

        Assert.Equal(Later, association.VerifiedAtUtc);
        DomainAssert.Rejected(() => association.MarkVerified(Later.AddDays(1)), "Föreningen är redan verifierad.");
        Assert.Equal(Later, association.VerifiedAtUtc);
    }

    [Fact]
    public void MarkVerified_rejects_time_that_is_not_utc_also_when_already_verified()
    {
        var association = new Association(Id, "Brf Eken", false, "556677-8899", Created);
        DomainAssert.Rejected(() => association.MarkVerified(NotUtc), "Tiden måste anges i UTC.");
        Assert.Null(association.VerifiedAtUtc);

        association.MarkVerified(Later);
        DomainAssert.Rejected(() => association.MarkVerified(NotUtc), "Tiden måste anges i UTC.");
    }
}
