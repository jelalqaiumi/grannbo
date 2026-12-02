using Grannbo.Domain.Apartments;
using Grannbo.UnitTests.Shared;
using Xunit;

namespace Grannbo.UnitTests.Apartments;

public sealed class ApartmentTests
{
    private static readonly Guid Id = Guid.Parse("b1000000-0000-4000-8000-000000000001");
    private static readonly Guid AssociationId = Guid.Parse("b2000000-0000-4000-8000-000000000002");

    public static TheoryData<string, string, bool> NumberLengths => TextLengthCases.For(20);

    [Fact]
    public void Creates_an_apartment()
    {
        var apartment = new Apartment(Id, AssociationId, "1001");

        Assert.Equal(Id, apartment.Id);
        Assert.Equal(AssociationId, apartment.AssociationId);
        Assert.Equal("1001", apartment.Number);
    }

    [Fact]
    public void Empty_id_is_rejected_first()
    {
        DomainAssert.Rejected(() => new Apartment(Guid.Empty, Guid.Empty, ""), "Lägenhetens id får inte vara tomt.");
    }

    [Fact]
    public void Empty_association_id_is_rejected()
    {
        DomainAssert.Rejected(() => new Apartment(Id, Guid.Empty, ""), "Föreningens id får inte vara tomt.");
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData(" ")]
    public void Empty_number_is_rejected(string? number)
    {
        DomainAssert.Rejected(() => new Apartment(Id, AssociationId, number!), "Lägenhetsnumret får inte vara tomt.");
    }

    [Theory]
    [MemberData(nameof(NumberLengths))]
    public void Number_length_is_counted_in_text_elements_and_utf16_units(string label, string number, bool accepted)
    {
        Assert.NotEmpty(label);
        if (accepted)
        {
            Assert.Equal(number, new Apartment(Id, AssociationId, number).Number);
        }
        else
        {
            DomainAssert.Rejected(() => new Apartment(Id, AssociationId, number), "Lägenhetsnumret får vara högst 20 tecken.");
        }
    }
}
