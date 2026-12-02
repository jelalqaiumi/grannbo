using System.Globalization;

namespace Grannbo.Domain.Time;

public static class StockholmTime
{
    public const string ZoneId = "Europe/Stockholm";

    private static readonly Lazy<TimeZoneInfo> LazyZone = new(() => FindZone(ZoneId));

    public static TimeZoneInfo Zone => LazyZone.Value;

    public static DateTime ToLocal(DateTimeOffset utc) => ToStockholmOffset(utc).DateTime;

    public static DateOnly LocalDate(DateTimeOffset utc) => DateOnly.FromDateTime(ToLocal(utc));

    public static DateTimeOffset ToStockholmOffset(DateTimeOffset utc)
    {
        if (utc.Offset != TimeSpan.Zero)
        {
            throw new ArgumentException("Tiden måste anges i UTC.");
        }

        return TimeZoneInfo.ConvertTime(utc, Zone);
    }

    public static bool TryToUtc(DateOnly date, TimeOnly time, out DateTimeOffset utc)
    {
        var local = date.ToDateTime(time);
        if (Zone.IsInvalidTime(local))
        {
            utc = default;
            return false;
        }

        utc = FromLocal(local);
        return true;
    }

    public static DateTimeOffset ToUtcLenient(DateOnly date, TimeOnly time)
    {
        var local = date.ToDateTime(time);
        return Zone.IsInvalidTime(local)
            ? FromLocal(new DateTime(local.Year, local.Month, local.Day, local.Hour, 0, 0))
            : FromLocal(local);
    }

    public static DateOnly StartOfIsoWeek(DateOnly date)
    {
        var day = date.ToDateTime(TimeOnly.MinValue);
        return DateOnly.FromDateTime(ISOWeek.ToDateTime(ISOWeek.GetYear(day), ISOWeek.GetWeekOfYear(day), DayOfWeek.Monday));
    }

    public static int IsoWeek(DateOnly date) => ISOWeek.GetWeekOfYear(date.ToDateTime(TimeOnly.MinValue));

    internal static TimeZoneInfo FindZone(string id)
    {
        try
        {
            return TimeZoneInfo.FindSystemTimeZoneById(id);
        }
        catch (TimeZoneNotFoundException ex)
        {
            throw new InvalidOperationException($"Tidszonen {id} finns inte på den här datorn.", ex);
        }
    }

    private static DateTimeOffset FromLocal(DateTime local)
    {
        var offset = Zone.IsAmbiguousTime(local) ? Zone.GetAmbiguousTimeOffsets(local).Max() : Zone.GetUtcOffset(local);
        try
        {
            return new DateTimeOffset(local, offset).ToOffset(TimeSpan.Zero);
        }
        catch (ArgumentOutOfRangeException)
        {
            throw new ArgumentOutOfRangeException("date", "Tiden ligger utanför det tidsintervall som kan lagras.");
        }
    }
}
