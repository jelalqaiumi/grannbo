using System.Globalization;
using Xunit;

namespace Grannbo.UnitTests.Shared;

public sealed class TextLengthCasesTests
{
    [Fact]
    public void The_samples_have_the_lengths_in_14_2()
    {
        AssertSample(TextLengthCases.Accent, 1, 2);
        AssertSample(TextLengthCases.Flag, 1, 4);
        AssertSample(TextLengthCases.Family, 1, 11);
        Assert.Equal(7, TextLengthCases.Family.EnumerateRunes().Count());
        Assert.Equal("ababab", TextLengthCases.Repeat("ab", 3));
        Assert.Equal(string.Empty, TextLengthCases.Repeat("ab", 0));
    }

    [Fact]
    public void For_gives_n_and_n_plus_one_of_each_sort()
    {
        var cases = TextLengthCases.For(200).Select(row => row.Data).ToArray();

        Assert.Equal(
            ["ascii 200", "ascii 201", "accent 200", "accent 201", "flagga 200", "flagga 201", "familj 181", "familj 182"],
            cases.Select(c => c.Item1));
        Assert.Equal([true, false, true, false, true, false, true, false], cases.Select(c => c.Item3));
        Assert.Equal([200, 201, 200, 201, 200, 201, 181, 182], cases.Select(c => new StringInfo(c.Item2).LengthInTextElements));
        Assert.Equal([200, 201, 400, 402, 800, 804, 1991, 2002], cases.Select(c => c.Item2.Length));
    }

    [Fact]
    public void For_counts_the_prefix_in_the_length()
    {
        var cases = TextLengthCases.For(20, "ab").Select(row => row.Data.Item2).ToArray();

        Assert.All(cases, c => Assert.StartsWith("ab", c, StringComparison.Ordinal));
        Assert.Equal([20, 21, 20, 21, 20, 21, 20, 21], cases.Select(c => new StringInfo(c).LengthInTextElements));
        Assert.Equal([20, 21, 38, 40, 74, 78, 200, 211], cases.Select(c => c.Length));
    }

    private static void AssertSample(string sample, int textElements, int utf16Units)
    {
        Assert.Equal(textElements, new StringInfo(sample).LengthInTextElements);
        Assert.Equal(utf16Units, sample.Length);
    }
}
