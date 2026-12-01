using Grannbo.Domain.Users;
using Xunit;

namespace Grannbo.UnitTests.Users;

public sealed class UserRoleTests
{
    [Fact]
    public void Has_the_roles_in_order()
    {
        Assert.Equal(["Resident", "Board", "Guest"], Enum.GetNames<UserRole>());
    }
}
