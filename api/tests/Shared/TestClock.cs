namespace Grannbo.Tests.Shared;

public sealed class TestClock : TimeProvider
{
    private DateTimeOffset _utcNow;

    public TestClock(DateTimeOffset utcNow)
    {
        Set(utcNow);
    }

    public int Reads { get; private set; }

    public override TimeZoneInfo LocalTimeZone => TimeZoneInfo.Utc;

    public override DateTimeOffset GetUtcNow()
    {
        Reads++;
        return _utcNow;
    }

    public void Set(DateTimeOffset utcNow)
    {
        if (utcNow.Offset != TimeSpan.Zero)
        {
            throw new ArgumentException("Tiden måste anges i UTC.");
        }

        _utcNow = utcNow;
    }
}
