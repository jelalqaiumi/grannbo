using Grannbo.Infrastructure.Persistence;
using Xunit;

namespace Grannbo.Api.Tests.Infrastructure.Persistence;

public sealed class DatabaseStartupExceptionTests
{
    [Fact]
    public void Carries_the_message_without_inner_exception()
    {
        var ex = new DatabaseStartupException("Ett fel vid start.");

        Assert.Equal("Ett fel vid start.", ex.Message);
        Assert.Null(ex.InnerException);
    }

    [Fact]
    public void Carries_the_message_and_the_inner_exception()
    {
        var inner = new TimeoutException("orsak");

        var ex = new DatabaseStartupException("Ett fel vid start.", inner);

        Assert.Equal("Ett fel vid start.", ex.Message);
        Assert.Same(inner, ex.InnerException);
    }
}
