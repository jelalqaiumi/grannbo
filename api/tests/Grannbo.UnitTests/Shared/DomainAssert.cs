using Grannbo.Domain;
using Xunit;

namespace Grannbo.UnitTests.Shared;

// Hela meddelandet asserteras, inte bara typen (LARDOMAR, "Ett undantagstest asserterar hela meddelandet").
internal static class DomainAssert
{
    public static void Rejected(Action action, string message)
    {
        var ex = Assert.Throws<DomainException>(action);
        Assert.Equal(message, ex.Message);
    }

    public static void Rejected(Func<object?> action, string message)
    {
        var ex = Assert.Throws<DomainException>(action);
        Assert.Equal(message, ex.Message);
    }
}
