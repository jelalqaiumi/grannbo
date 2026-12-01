using Grannbo.Tests.Shared;
using Xunit;

namespace Grannbo.UnitTests.Shared;

public sealed class TestClockTests
{
    private static readonly DateTimeOffset First = new(2026, 12, 1, 11, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset Second = new(2026, 12, 2, 0, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset NotUtc = new(2026, 12, 1, 12, 0, 0, TimeSpan.FromHours(1));

    [Fact]
    public void GetUtcNow_gives_the_value()
    {
        Assert.Equal(First, new TestClock(First).GetUtcNow());
    }

    [Fact]
    public void Reads_counts_calls_to_GetUtcNow()
    {
        var clock = new TestClock(First);

        Assert.Equal(0, clock.Reads);
        clock.GetUtcNow();
        Assert.Equal(1, clock.Reads);
        clock.GetUtcNow();
        Assert.Equal(2, clock.Reads);
    }

    [Fact]
    public void Set_changes_the_value_and_keeps_Reads()
    {
        var clock = new TestClock(First);
        clock.GetUtcNow();

        clock.Set(Second);

        Assert.Equal(1, clock.Reads);
        Assert.Equal(Second, clock.GetUtcNow());
        Assert.Equal(2, clock.Reads);
    }

    [Fact]
    public void LocalTimeZone_is_utc()
    {
        Assert.Same(TimeZoneInfo.Utc, new TestClock(First).LocalTimeZone);
    }

    [Fact]
    public void Constructor_rejects_time_that_is_not_utc()
    {
        var ex = Assert.Throws<ArgumentException>(() => new TestClock(NotUtc));

        Assert.Equal("Tiden måste anges i UTC.", ex.Message);
    }

    [Fact]
    public void Set_rejects_time_that_is_not_utc_and_keeps_the_old_value()
    {
        var clock = new TestClock(First);

        var ex = Assert.Throws<ArgumentException>(() => clock.Set(NotUtc));

        Assert.Equal("Tiden måste anges i UTC.", ex.Message);
        Assert.Equal(First, clock.GetUtcNow());
    }
}
