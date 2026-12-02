using Xunit;

namespace Grannbo.UnitTests.Shared;

// Gränstexterna i 14.2 (D160): ASCII, e följt av U+0301, Sveriges flagga och familjeemojin.
internal static class TextLengthCases
{
    public const string Accent = "e\u0301";
    public const string Flag = "\U0001F1F8\U0001F1EA";
    public const string Family = "\U0001F468\u200D\U0001F469\u200D\U0001F467\u200D\U0001F466";

    public static string Repeat(string unit, int count) => string.Concat(Enumerable.Repeat(unit, count));

    // Fallen för en text med gränsen n: (namn, text, godtas). Prefixet räknas med i längden.
    public static TheoryData<string, string, bool> For(int n, string prefix = "")
    {
        var free = n - prefix.Length;
        var family = (10 * n - prefix.Length) / 11;
        return new TheoryData<string, string, bool>
        {
            { $"ascii {n}", prefix + Repeat("a", free), true },
            { $"ascii {n + 1}", prefix + Repeat("a", free + 1), false },
            { $"accent {n}", prefix + Repeat(Accent, free), true },
            { $"accent {n + 1}", prefix + Repeat(Accent, free + 1), false },
            { $"flagga {n}", prefix + Repeat(Flag, free), true },
            { $"flagga {n + 1}", prefix + Repeat(Flag, free + 1), false },
            { $"familj {family}", prefix + Repeat(Family, family), true },
            { $"familj {family + 1}", prefix + Repeat(Family, family + 1), false },
        };
    }
}
