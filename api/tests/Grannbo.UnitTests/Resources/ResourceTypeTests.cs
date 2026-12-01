using Grannbo.Domain.Resources;
using Xunit;

namespace Grannbo.UnitTests.Resources;

public sealed class ResourceTypeTests
{
    [Fact]
    public void Has_the_types_in_order()
    {
        Assert.Equal(["Laundry", "Sauna", "PartyRoom"], Enum.GetNames<ResourceType>());
    }
}
