using Grannbo.Domain;
using Xunit;
using Xunit.Sdk;

namespace Grannbo.UnitTests.Shared;

public sealed class DomainAssertTests
{
    [Fact]
    public void Rejected_passes_when_the_whole_message_matches()
    {
        DomainAssert.Rejected(() => throw new DomainException("Hela texten."), "Hela texten.");
        DomainAssert.Rejected(() => Throwing(), "Hela texten.");
    }

    [Fact]
    public void Rejected_fails_on_another_message()
    {
        Assert.Throws<EqualException>(() => DomainAssert.Rejected(() => throw new DomainException("Hela texten."), "Hela"));
        Assert.Throws<EqualException>(() => DomainAssert.Rejected(() => Throwing(), "Hela"));
    }

    [Fact]
    public void Rejected_fails_without_exception_or_with_another_type()
    {
        Assert.Throws<ThrowsException>(() => DomainAssert.Rejected(() => { }, "Hela texten."));
        Assert.Throws<ThrowsException>(() => DomainAssert.Rejected(() => (object?)"värde", "Hela texten."));
        Assert.Throws<ThrowsException>(() => DomainAssert.Rejected(() => throw new InvalidOperationException("Hela texten."), "Hela texten."));
    }

    private static object Throwing() => throw new DomainException("Hela texten.");
}
