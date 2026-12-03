using Grannbo.Infrastructure.Persistence;
using Xunit;

namespace Grannbo.Api.Tests.Infrastructure.Persistence;

public sealed class PostgresConstraintsTests
{
    [Fact]
    public void Constants_are_the_names_and_codes_in_14_3()
    {
        Assert.Equal("IX_Bookings_ResourceId_StartUtc_Active", PostgresConstraints.SlotStartUnique);
        Assert.Equal("EX_Bookings_ResourceId_Period_Active", PostgresConstraints.SlotOverlapExclusion);
        Assert.Equal("23505", PostgresConstraints.UniqueViolation);
        Assert.Equal("23P01", PostgresConstraints.ExclusionViolation);
    }
}
