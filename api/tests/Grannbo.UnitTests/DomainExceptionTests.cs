using Grannbo.Domain;
using Xunit;

namespace Grannbo.UnitTests;

public sealed class DomainExceptionTests
{
    [Fact]
    public void Carries_the_message()
    {
        var ex = new DomainException("Ett fel.");

        Assert.Equal("Ett fel.", ex.Message);
        Assert.IsAssignableFrom<Exception>(ex);
    }

    [Fact]
    public void NotEmpty_throws_for_empty_guid_and_accepts_other()
    {
        var ex = Assert.Throws<DomainException>(() => DomainGuard.NotEmpty(Guid.Empty, "Tomt id."));
        Assert.Equal("Tomt id.", ex.Message);

        DomainGuard.NotEmpty(Guid.Parse("11111111-1111-1111-1111-111111111111"), "Tomt id.");
    }

    [Fact]
    public void Utc_throws_for_offset_and_accepts_utc()
    {
        var ex = Assert.Throws<DomainException>(() => DomainGuard.Utc(new DateTimeOffset(2026, 12, 1, 12, 0, 0, TimeSpan.FromHours(1))));
        Assert.Equal("Tiden måste anges i UTC.", ex.Message);

        DomainGuard.Utc(new DateTimeOffset(2026, 12, 1, 12, 0, 0, TimeSpan.Zero));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("\t")]
    public void Text_throws_the_empty_message_for_empty_text(string? value)
    {
        var ex = Assert.Throws<DomainException>(() => DomainGuard.Text(value, 3, "Tom.", "Lång."));
        Assert.Equal("Tom.", ex.Message);
    }

    [Theory]
    [InlineData("abc", true)]
    [InlineData("abcd", false)]
    [InlineData("e\u0301e\u0301e\u0301", true)]
    [InlineData("e\u0301e\u0301e\u0301e\u0301", false)]
    public void Text_counts_text_elements(string value, bool accepted)
    {
        AssertText(value, 3, accepted);
    }

    [Fact]
    public void Text_accepts_exactly_ten_times_n_utf16_units_and_rejects_one_more()
    {
        // n = 2: tjugo UTF-16-enheter i två textelement godtas, tjugoen fälls.
        var ten = "e" + new string('\u0301', 9);
        Assert.Equal(10, ten.Length);
        AssertText(ten + "b" + new string('\u0301', 9), 2, true);
        AssertText(ten + "b" + new string('\u0301', 10), 2, false);
    }

    private static void AssertText(string value, int max, bool accepted)
    {
        if (accepted)
        {
            DomainGuard.Text(value, max, "Tom.", "Lång.");
            return;
        }

        var ex = Assert.Throws<DomainException>(() => DomainGuard.Text(value, max, "Tom.", "Lång."));
        Assert.Equal("Lång.", ex.Message);
    }
}
