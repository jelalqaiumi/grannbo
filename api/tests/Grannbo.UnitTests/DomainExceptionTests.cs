using Grannbo.Domain;
using Xunit;

namespace Grannbo.UnitTests;

public sealed class DomainExceptionTests
{
    [Fact]
    public void Carries_the_message()
    {
        var ex = new DomainException("Ett fel.");

        Assert.Equal("Ett fel.", ex.Message);
        Assert.IsAssignableFrom<Exception>(ex);
    }
}
