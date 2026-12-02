using Grannbo.Domain.Time;
using Xunit;

namespace Grannbo.UnitTests.Time;

public sealed class StockholmTimeTests
{
    private static DateTimeOffset Utc(int year, int month, int day, int hour, int minute = 0, int second = 0) =>
        new(year, month, day, hour, minute, second, TimeSpan.Zero);

    [Fact]
    public void Zone_id_is_europe_stockholm()
    {
        Assert.Equal("Europe/Stockholm", StockholmTime.ZoneId);
    }

    [Fact]
    public void Zone_has_winter_and_summer_offsets()
    {
        Assert.Equal(TimeSpan.FromHours(1), StockholmTime.Zone.GetUtcOffset(Utc(2026, 1, 15, 12)));
        Assert.Equal(TimeSpan.FromHours(2), StockholmTime.Zone.GetUtcOffset(Utc(2026, 7, 15, 12)));
        Assert.Same(StockholmTime.Zone, StockholmTime.Zone);
    }

    [Fact]
    public void FindZone_finds_stockholm()
    {
        Assert.Equal(TimeSpan.FromHours(2), StockholmTime.FindZone("Europe/Stockholm").GetUtcOffset(Utc(2026, 7, 15, 12)));
    }

    [Fact]
    public void FindZone_with_unknown_id_throws_with_swedish_text_and_inner_exception()
    {
        var ex = Assert.Throws<InvalidOperationException>(() => StockholmTime.FindZone("Grannbo/Finns-Inte"));

        Assert.Equal("Tidszonen Grannbo/Finns-Inte finns inte på den här datorn.", ex.Message);
        Assert.IsType<TimeZoneNotFoundException>(ex.InnerException);
    }

    [Fact]
    public void ToStockholmOffset_gives_winter_and_summer_offset()
    {
        var winter = StockholmTime.ToStockholmOffset(Utc(2026, 12, 7, 6));
        var summer = StockholmTime.ToStockholmOffset(Utc(2026, 6, 8, 5));

        Assert.Equal(new DateTimeOffset(2026, 12, 7, 7, 0, 0, TimeSpan.FromHours(1)), winter);
        Assert.Equal(TimeSpan.FromHours(1), winter.Offset);
        Assert.Equal(new DateTimeOffset(2026, 6, 8, 7, 0, 0, TimeSpan.FromHours(2)), summer);
        Assert.Equal(TimeSpan.FromHours(2), summer.Offset);
    }

    [Fact]
    public void ToLocal_gives_unspecified_local_time()
    {
        var winter = StockholmTime.ToLocal(Utc(2026, 12, 7, 6));

        Assert.Equal(new DateTime(2026, 12, 7, 7, 0, 0), winter);
        Assert.Equal(DateTimeKind.Unspecified, winter.Kind);
        Assert.Equal(new DateTime(2026, 6, 8, 7, 0, 0), StockholmTime.ToLocal(Utc(2026, 6, 8, 5)));
        Assert.Equal(new DateTime(2026, 10, 25, 2, 30, 0), StockholmTime.ToLocal(Utc(2026, 10, 25, 0, 30)));
        Assert.Equal(new DateTime(2026, 10, 25, 2, 30, 0), StockholmTime.ToLocal(Utc(2026, 10, 25, 1, 30)));
    }

    [Theory]
    [InlineData(2026, 3, 28, 22, 59, 59, 2026, 3, 28)]
    [InlineData(2026, 3, 28, 23, 0, 0, 2026, 3, 29)]
    [InlineData(2026, 7, 14, 21, 59, 59, 2026, 7, 14)]
    [InlineData(2026, 7, 14, 22, 0, 0, 2026, 7, 15)]
    public void LocalDate_at_local_midnight(int y, int mo, int d, int h, int mi, int s, int ey, int em, int ed)
    {
        Assert.Equal(new DateOnly(ey, em, ed), StockholmTime.LocalDate(Utc(y, mo, d, h, mi, s)));
    }

    [Fact]
    public void LocalDate_at_the_ends_of_the_range()
    {
        Assert.Equal(new DateOnly(9999, 12, 31), StockholmTime.LocalDate(DateTimeOffset.MaxValue));
        Assert.Equal(new DateOnly(1, 1, 1), StockholmTime.LocalDate(DateTimeOffset.MinValue));
    }

    [Fact]
    public void Time_that_is_not_utc_is_rejected()
    {
        var notUtc = new DateTimeOffset(2026, 12, 7, 7, 0, 0, TimeSpan.FromHours(1));

        Assert.Equal("Tiden måste anges i UTC.", Assert.Throws<ArgumentException>(() => StockholmTime.ToStockholmOffset(notUtc)).Message);
        Assert.Equal("Tiden måste anges i UTC.", Assert.Throws<ArgumentException>(() => StockholmTime.LocalDate(notUtc)).Message);
        Assert.Equal("Tiden måste anges i UTC.", Assert.Throws<ArgumentException>(() => StockholmTime.ToLocal(notUtc)).Message);
    }

    [Fact]
    public void TryToUtc_converts_winter_and_summer_time()
    {
        Assert.True(StockholmTime.TryToUtc(new DateOnly(2026, 12, 7), new TimeOnly(7, 0), out var winter));
        Assert.Equal(Utc(2026, 12, 7, 6), winter);
        Assert.Equal(TimeSpan.Zero, winter.Offset);
        Assert.True(StockholmTime.TryToUtc(new DateOnly(2026, 6, 8), new TimeOnly(7, 0), out var summer));
        Assert.Equal(Utc(2026, 6, 8, 5), summer);
    }

    [Fact]
    public void TryToUtc_is_false_in_the_gap()
    {
        Assert.False(StockholmTime.TryToUtc(new DateOnly(2026, 3, 29), new TimeOnly(2, 30), out var utc));
        Assert.Equal(default, utc);
    }

    [Fact]
    public void TryToUtc_gives_the_earlier_instant_for_ambiguous_time()
    {
        Assert.True(StockholmTime.TryToUtc(new DateOnly(2026, 10, 25), new TimeOnly(2, 30), out var utc));
        Assert.Equal(Utc(2026, 10, 25, 0, 30), utc);
    }

    [Fact]
    public void ToUtcLenient_gives_the_first_instant_after_the_gap()
    {
        var expected = Utc(2026, 3, 29, 1);

        Assert.Equal(expected, StockholmTime.ToUtcLenient(new DateOnly(2026, 3, 29), new TimeOnly(2, 30)));
        Assert.Equal(expected, StockholmTime.ToUtcLenient(new DateOnly(2026, 3, 29), new TimeOnly(2, 0)));
        Assert.Equal(expected, StockholmTime.ToUtcLenient(new DateOnly(2026, 3, 29), new TimeOnly(2, 59, 59)));
        Assert.Equal(expected, StockholmTime.ToUtcLenient(new DateOnly(2026, 3, 29), new TimeOnly(2, 59, 59).Add(TimeSpan.FromTicks(9_999_999))));
        Assert.Equal(TimeSpan.Zero, StockholmTime.ToUtcLenient(new DateOnly(2026, 3, 29), new TimeOnly(2, 30)).Offset);
    }

    [Fact]
    public void ToUtcLenient_gives_the_earlier_instant_for_ambiguous_time_and_converts_other_times()
    {
        Assert.Equal(Utc(2026, 10, 25, 0, 30), StockholmTime.ToUtcLenient(new DateOnly(2026, 10, 25), new TimeOnly(2, 30)));
        Assert.Equal(Utc(2026, 3, 29, 1), StockholmTime.ToUtcLenient(new DateOnly(2026, 3, 29), new TimeOnly(3, 0)));
        Assert.Equal(Utc(2026, 3, 29, 0, 59, 59), StockholmTime.ToUtcLenient(new DateOnly(2026, 3, 29), new TimeOnly(1, 59, 59)));
        Assert.Equal(Utc(2026, 12, 7, 6, 15, 30), StockholmTime.ToUtcLenient(new DateOnly(2026, 12, 7), new TimeOnly(7, 15, 30)));
    }

    [Fact]
    public void TryToUtc_and_ToUtcLenient_reject_time_before_the_range()
    {
        var tryEx = Assert.Throws<ArgumentOutOfRangeException>(() => StockholmTime.TryToUtc(DateOnly.MinValue, TimeOnly.MinValue, out _));
        var lenientEx = Assert.Throws<ArgumentOutOfRangeException>(() => StockholmTime.ToUtcLenient(DateOnly.MinValue, TimeOnly.MinValue));

        Assert.StartsWith("Tiden ligger utanför det tidsintervall som kan lagras.", tryEx.Message, StringComparison.Ordinal);
        Assert.Equal("date", tryEx.ParamName);
        Assert.StartsWith("Tiden ligger utanför det tidsintervall som kan lagras.", lenientEx.Message, StringComparison.Ordinal);
        Assert.Equal("date", lenientEx.ParamName);
    }

    [Theory]
    [InlineData(2025, 12, 29, 1)]
    [InlineData(2026, 11, 30, 49)]
    [InlineData(2026, 12, 28, 53)]
    [InlineData(2027, 1, 4, 1)]
    public void IsoWeek_gives_the_iso_week(int year, int month, int day, int week)
    {
        Assert.Equal(week, StockholmTime.IsoWeek(new DateOnly(year, month, day)));
    }

    [Theory]
    [InlineData(2027, 1, 3, 2026, 12, 28)]
    [InlineData(2026, 12, 28, 2026, 12, 28)]
    [InlineData(2026, 12, 2, 2026, 11, 30)]
    public void StartOfIsoWeek_gives_the_monday(int year, int month, int day, int ey, int em, int ed)
    {
        Assert.Equal(new DateOnly(ey, em, ed), StockholmTime.StartOfIsoWeek(new DateOnly(year, month, day)));
    }
}
