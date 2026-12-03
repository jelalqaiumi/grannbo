using Grannbo.Domain.Resources;
using Grannbo.UnitTests.Shared;
using Xunit;

namespace Grannbo.UnitTests.Resources;

public sealed class ResourceTests
{
    private static readonly Guid Id = Guid.Parse("d1000000-0000-4000-8000-000000000001");
    private static readonly Guid AssociationId = Guid.Parse("d2000000-0000-4000-8000-000000000002");
    private static readonly Guid ImageId = Guid.Parse("d3000000-0000-4000-8000-000000000003");
    private static readonly Guid RuleId = Guid.Parse("d4000000-0000-4000-8000-000000000004");
    private const string LocalUrlMessage = "En adress på den egna webbplatsen får bara innehålla a–z, A–Z, 0–9 och . _ ~ / -, utan // och ..";

    public static TheoryData<string, string, bool> NameLengths => TextLengthCases.For(100);

    public static TheoryData<string, string, bool> DescriptionLengths => TextLengthCases.For(2000);

    public static TheoryData<string, string, bool> OpeningHoursLengths => TextLengthCases.For(200);

    public static TheoryData<string, string, bool> UrlLengths => TextLengthCases.For(2048, "https://x/");

    public static TheoryData<string, string, bool> AltTextLengths => TextLengthCases.For(300);

    public static TheoryData<string, string, bool> RuleTypeLengths => TextLengthCases.For(50);

    [Fact]
    public void Creates_a_resource_without_images_and_rules()
    {
        var resource = Laundry();

        Assert.Equal(Id, resource.Id);
        Assert.Equal(AssociationId, resource.AssociationId);
        Assert.Equal(ResourceType.Laundry, resource.Type);
        Assert.Equal("Tvättstugan", resource.Name);
        Assert.Equal("Två maskiner och torktumlare.", resource.Description);
        Assert.Equal(2, resource.Capacity);
        Assert.Equal("Alla dagar 07–22", resource.OpeningHours);
        Assert.Empty(resource.Images);
        Assert.Empty(resource.Rules);
    }

    [Fact]
    public void Empty_ids_are_rejected_in_order()
    {
        DomainAssert.Rejected(() => new Resource(Guid.Empty, Guid.Empty, (ResourceType)9, "", "", 0, ""), "Lokalens id får inte vara tomt.");
        DomainAssert.Rejected(() => new Resource(Id, Guid.Empty, (ResourceType)9, "", "", 0, ""), "Föreningens id får inte vara tomt.");
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(3)]
    public void Unknown_type_is_rejected(int type)
    {
        DomainAssert.Rejected(() => new Resource(Id, AssociationId, (ResourceType)type, "", "", 0, ""), "Okänd lokaltyp.");
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData(" ")]
    public void Empty_texts_are_rejected_in_order(string? empty)
    {
        DomainAssert.Rejected(() => new Resource(Id, AssociationId, ResourceType.Sauna, empty!, empty!, 0, empty!), "Lokalens namn får inte vara tomt.");
        DomainAssert.Rejected(() => new Resource(Id, AssociationId, ResourceType.Sauna, "Bastun", empty!, 0, empty!), "Lokalens beskrivning får inte vara tom.");
        DomainAssert.Rejected(() => new Resource(Id, AssociationId, ResourceType.Sauna, "Bastun", "Bastu.", 1, empty!), "Öppettiderna får inte vara tomma.");
    }

    [Theory]
    [MemberData(nameof(NameLengths))]
    public void Name_length(string label, string name, bool accepted)
    {
        Assert.NotEmpty(label);
        AssertLength(() => new Resource(Id, AssociationId, ResourceType.PartyRoom, name, "Lokal.", 1, "Kvällar").Name, name, accepted, "Lokalens namn får vara högst 100 tecken.");
    }

    [Theory]
    [MemberData(nameof(DescriptionLengths))]
    public void Description_length(string label, string description, bool accepted)
    {
        Assert.NotEmpty(label);
        AssertLength(() => new Resource(Id, AssociationId, ResourceType.PartyRoom, "Festlokalen", description, 1, "Kvällar").Description, description, accepted, "Lokalens beskrivning får vara högst 2000 tecken.");
    }

    [Theory]
    [MemberData(nameof(OpeningHoursLengths))]
    public void Opening_hours_length(string label, string hours, bool accepted)
    {
        Assert.NotEmpty(label);
        AssertLength(() => new Resource(Id, AssociationId, ResourceType.PartyRoom, "Festlokalen", "Lokal.", 1, hours).OpeningHours, hours, accepted, "Öppettiderna får vara högst 200 tecken.");
    }

    [Fact]
    public void Capacity_must_be_at_least_one()
    {
        DomainAssert.Rejected(() => new Resource(Id, AssociationId, ResourceType.Sauna, "Bastun", "Bastu.", 0, ""), "Kapaciteten måste vara minst 1.");
        Assert.Equal(1, new Resource(Id, AssociationId, ResourceType.Sauna, "Bastun", "Bastu.", 1, "Kvällar").Capacity);
    }

    [Fact]
    public void AddImage_adds_images_in_position_order()
    {
        var resource = Laundry();
        var second = Guid.Parse("d3000000-0000-4000-8000-000000000033");
        var third = Guid.Parse("d3000000-0000-4000-8000-000000000333");

        var a = resource.AddImage(ImageId, "/media/premises/a-800.jpg", "Tvättstugan med två maskiner", 800, 600, "image/jpeg");
        var b = resource.AddImage(second, "https://cdn.example/a.jpg", "Torkrummet", 1200, 900, "image/webp");
        var c = resource.AddImage(third, "http://cdn.example/b.png", "Mangeln", 640, 480, "image/png");

        Assert.Equal([a, b, c], resource.Images);
        Assert.Equal([0, 1, 2], resource.Images.Select(i => i.Position));
        Assert.Equal(ImageId, a.Id);
        Assert.Equal(Id, a.ResourceId);
        Assert.Equal("/media/premises/a-800.jpg", a.Url);
        Assert.Equal("Tvättstugan med två maskiner", a.AltText);
        Assert.Equal(800, a.Width);
        Assert.Equal(600, a.Height);
        Assert.Equal("image/jpeg", a.ContentType);
    }

    [Fact]
    public void AddImage_rejects_empty_id_first()
    {
        DomainAssert.Rejected(() => Laundry().AddImage(Guid.Empty, "", "", 0, 0, ""), "Bildens id får inte vara tomt.");
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData(" ")]
    public void AddImage_rejects_empty_url(string? url)
    {
        DomainAssert.Rejected(() => Laundry().AddImage(ImageId, url!, "", 0, 0, ""), "Bildens adress får inte vara tom.");
    }

    [Theory]
    [MemberData(nameof(UrlLengths))]
    public void AddImage_url_length(string label, string url, bool accepted)
    {
        Assert.NotEmpty(label);
        AssertLength(() => Laundry().AddImage(ImageId, url, "Bild", 1, 1, "image/png").Url, url, accepted, "Bildens adress får vara högst 2048 tecken.");
    }

    [Theory]
    [InlineData("ftp://x/y.jpg")]
    [InlineData("HTTPS://cdn.example/a.jpg")]
    [InlineData("Http://cdn.example/a.jpg")]
    [InlineData("media/a.jpg")]
    [InlineData("https:/cdn.example/a.jpg")]
    public void AddImage_rejects_url_with_other_start(string url)
    {
        DomainAssert.Rejected(() => Laundry().AddImage(ImageId, url, "", 0, 0, ""), "Bildens adress måste börja med https://, http:// eller /.");
    }

    [Theory]
    [InlineData("https://")]
    [InlineData("http://")]
    [InlineData("https://a b/x.jpg")]
    [InlineData("https://cdn.example/a b.jpg")]
    [InlineData("https://cdn.example/a\u0001b.jpg")]
    [InlineData("https://cdn.example/a\\b.jpg")]
    [InlineData("http://cdn.example/a\tb.jpg")]
    public void AddImage_rejects_invalid_web_address(string url)
    {
        DomainAssert.Rejected(() => Laundry().AddImage(ImageId, url, "", 0, 0, ""), "Bildens adress är inte en giltig webbadress.");
    }

    [Theory]
    [InlineData("//annan.example/b.jpg")]
    [InlineData("/\\annan.example/b.jpg")]
    [InlineData("/\t/annan.example/b.jpg")]
    [InlineData("/\n/annan.example/b.jpg")]
    [InlineData("/media/../x.jpg")]
    [InlineData("/media/..")]
    [InlineData("/..")]
    [InlineData("/media/a b.jpg")]
    [InlineData("/media/å.jpg")]
    [InlineData("/media/a.jpg\n")]
    [InlineData("/")]
    [InlineData("/media//a.jpg")]
    public void AddImage_rejects_local_address_outside_the_whitelist(string url)
    {
        DomainAssert.Rejected(() => Laundry().AddImage(ImageId, url, "", 0, 0, ""), LocalUrlMessage);
    }

    [Theory]
    [InlineData("/media/premises/a-800.jpg")]
    [InlineData("/a")]
    [InlineData("/A_Z.0~9-x/b")]
    [InlineData("/media/..a/b.jpg")]
    [InlineData("/media/a..")]
    [InlineData("/media/.../x")]
    public void AddImage_accepts_local_addresses_in_the_whitelist(string url)
    {
        Assert.Equal(url, Laundry().AddImage(ImageId, url, "Bild", 1, 1, "image/avif").Url);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData(" ")]
    public void AddImage_rejects_empty_alt_text(string? alt)
    {
        DomainAssert.Rejected(() => Laundry().AddImage(ImageId, "/a.jpg", alt!, 0, 0, ""), "Bilden måste ha en alt-text.");
    }

    [Theory]
    [MemberData(nameof(AltTextLengths))]
    public void AddImage_alt_text_length(string label, string alt, bool accepted)
    {
        Assert.NotEmpty(label);
        AssertLength(() => Laundry().AddImage(ImageId, "/a.jpg", alt, 1, 1, "image/png").AltText, alt, accepted, "Bildens alt-text får vara högst 300 tecken.");
    }

    [Fact]
    public void AddImage_width_and_height_must_be_at_least_one()
    {
        DomainAssert.Rejected(() => Laundry().AddImage(ImageId, "/a.jpg", "Bild", 0, 0, ""), "Bildens bredd måste vara minst 1 px.");
        DomainAssert.Rejected(() => Laundry().AddImage(ImageId, "/a.jpg", "Bild", 1, 0, ""), "Bildens höjd måste vara minst 1 px.");
        var image = Laundry().AddImage(ImageId, "/a.jpg", "Bild", 1, 1, "image/png");
        Assert.Equal(1, image.Width);
        Assert.Equal(1, image.Height);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("image/gif")]
    [InlineData("IMAGE/PNG")]
    [InlineData("image/jpg")]
    public void AddImage_rejects_unsupported_content_type(string? contentType)
    {
        DomainAssert.Rejected(() => Laundry().AddImage(ImageId, "/a.jpg", "Bild", 1, 1, contentType!), "Bildformatet stöds inte.");
    }

    [Theory]
    [InlineData("image/avif")]
    [InlineData("image/webp")]
    [InlineData("image/jpeg")]
    [InlineData("image/png")]
    public void AddImage_accepts_supported_content_types(string contentType)
    {
        Assert.Equal(contentType, Laundry().AddImage(ImageId, "/a.jpg", "Bild", 1, 1, contentType).ContentType);
    }

    [Fact]
    public void A_rejected_image_is_not_added()
    {
        var resource = Laundry();
        resource.AddImage(ImageId, "/a.jpg", "Bild", 1, 1, "image/png");

        DomainAssert.Rejected(() => resource.AddImage(ImageId, "/b.jpg", "Bild", 1, 1, "image/gif"), "Bildformatet stöds inte.");

        Assert.Single(resource.Images);
    }

    [Fact]
    public void AddRule_adds_rules_in_position_order()
    {
        var resource = Laundry();
        var second = Guid.Parse("d4000000-0000-4000-8000-000000000044");

        var a = resource.AddRule(RuleId, "FixedTimeSlots", """{"slots":["07:00-10:00"]}""");
        var b = resource.AddRule(second, "MaxBookingsPerPeriod", "{}");

        Assert.Equal([a, b], resource.Rules);
        Assert.Equal([0, 1], resource.Rules.Select(r => r.Position));
        Assert.Equal(RuleId, a.Id);
        Assert.Equal(Id, a.ResourceId);
        Assert.Equal("FixedTimeSlots", a.RuleType);
        Assert.Equal("""{"slots":["07:00-10:00"]}""", a.Parameters);
    }

    [Fact]
    public void AddRule_rejects_empty_id_first()
    {
        DomainAssert.Rejected(() => Laundry().AddRule(Guid.Empty, "", "x"), "Regelns id får inte vara tomt.");
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData(" ")]
    public void AddRule_rejects_empty_type(string? type)
    {
        DomainAssert.Rejected(() => Laundry().AddRule(RuleId, type!, "x"), "Regeltypen får inte vara tom.");
    }

    [Theory]
    [MemberData(nameof(RuleTypeLengths))]
    public void AddRule_type_length(string label, string type, bool accepted)
    {
        Assert.NotEmpty(label);
        AssertLength(() => Laundry().AddRule(RuleId, type, "{}").RuleType, type, accepted, "Regeltypen får vara högst 50 tecken.");
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("inte json")]
    [InlineData("{")]
    [InlineData("[]")]
    [InlineData("1")]
    [InlineData("\"text\"")]
    [InlineData("null")]
    [InlineData("{} {}")]
    public void AddRule_rejects_parameters_that_are_not_a_json_object(string? json)
    {
        DomainAssert.Rejected(() => Laundry().AddRule(RuleId, "FixedTimeSlots", json!), "Regelns parametrar måste vara ett JSON-objekt.");
    }

    // En ensam surrogat ger ArgumentException i JsonDocument.Parse (LARDOMAR 2026-12-02). Fallen står i
    // koden, eftersom xUnit lagrar InlineData och MemberData som UTF-8 och gör om surrogaten till U+FFFD.
    private static readonly string[] LoneSurrogates =
    [
        "{\"a\":\"\uD800\"}",
        "{\"\uDC00\":1}",
        "{}\uD800",
    ];

    [Fact]
    public void AddRule_rejects_parameters_with_a_lone_surrogate()
    {
        Assert.Equal(3, LoneSurrogates.Length);
        foreach (var json in LoneSurrogates)
        {
            Assert.Contains(json, char.IsSurrogate);
            DomainAssert.Rejected(() => Laundry().AddRule(RuleId, "FixedTimeSlots", json), "Regelns parametrar måste vara ett JSON-objekt.");
        }
    }

    private const string EscapeMessage = "Regelns parametrar får inte innehålla nolltecken eller surrogattecken som escape.";
    private const string NumberMessage = "Ett tal i regelns parametrar får ha högst 30 tecken och ingen exponent (e eller E).";

    [Theory]
    [InlineData("{\"a\":\"\\u0000\"}")]
    [InlineData("{\"\\u0000\":1}")]
    [InlineData("{\"a\":\"\\uD800\"}")]
    [InlineData("{\"a\":\"\\uDFFF\"}")]
    [InlineData("{\"a\":\"\\ud800\"}")]
    [InlineData("{\"a\":\"\\uDBFF\\uDC00\"}")]
    [InlineData("{\"a\":\"\\\\u0000\"}")]
    public void AddRule_rejects_escaped_null_and_surrogates(string json)
    {
        DomainAssert.Rejected(() => Laundry().AddRule(RuleId, "FixedTimeSlots", json), EscapeMessage);
    }

    [Theory]
    [InlineData("{\"a\":\"\\uD7FF\"}")]
    [InlineData("{\"a\":\"\\uE000\"}")]
    [InlineData("{\"a\":\"\\u0001\"}")]
    [InlineData("{\"a\":\"\\u00e5\"}")]
    [InlineData("{\"a\":\"u0000\"}")]
    public void AddRule_accepts_other_escapes(string json)
    {
        Assert.Equal(json, Laundry().AddRule(RuleId, "FixedTimeSlots", json).Parameters);
    }

    [Fact]
    public void AddRule_accepts_a_raw_emoji()
    {
        var json = "{\"a\":\"" + char.ConvertFromUtf32(0x1F600) + "\"}";

        Assert.Equal(json, Laundry().AddRule(RuleId, "FixedTimeSlots", json).Parameters);
    }

    [Theory]
    [InlineData("{\"a\":123456789012345678901234567890}")]
    [InlineData("{\"a\":-12345678901234567890123456789}")]
    [InlineData("{\"a\":0.1234567890123456789012345678}")]
    [InlineData("{\"a\":0.5}")]
    [InlineData("{\"a\":\"1e5\"}")]
    [InlineData("{\"e\":1}")]
    [InlineData("{\"a\":[1,2,{\"b\":3}],\"c\":{\"d\":true,\"f\":null}}")]
    public void AddRule_accepts_numbers_of_at_most_30_characters_without_exponent(string json)
    {
        Assert.Equal(json, Laundry().AddRule(RuleId, "FixedTimeSlots", json).Parameters);
    }

    [Theory]
    [InlineData("{\"a\":1234567890123456789012345678901}")]
    [InlineData("{\"a\":-123456789012345678901234567890}")]
    [InlineData("{\"a\":1e1}")]
    [InlineData("{\"a\":1E1}")]
    [InlineData("{\"a\":1e1000000}")]
    [InlineData("{\"a\":[1,2e3]}")]
    [InlineData("{\"a\":{\"b\":1e1}}")]
    public void AddRule_rejects_numbers_with_exponent_or_more_than_30_characters(string json)
    {
        DomainAssert.Rejected(() => Laundry().AddRule(RuleId, "FixedTimeSlots", json), NumberMessage);
    }

    [Fact]
    public void AddRule_checks_escapes_before_numbers_and_the_object_before_both()
    {
        DomainAssert.Rejected(() => Laundry().AddRule(RuleId, "FixedTimeSlots", "{\"a\":\"\\u0000\",\"b\":1e1}"), EscapeMessage);
        DomainAssert.Rejected(() => Laundry().AddRule(RuleId, "FixedTimeSlots", "1e1000000"), "Regelns parametrar måste vara ett JSON-objekt.");
    }

    private static Resource Laundry() =>
        new(Id, AssociationId, ResourceType.Laundry, "Tvättstugan", "Två maskiner och torktumlare.", 2, "Alla dagar 07–22");

    private static void AssertLength(Func<string> create, string text, bool accepted, string message)
    {
        if (accepted)
        {
            Assert.Equal(text, create());
        }
        else
        {
            DomainAssert.Rejected(() => create(), message);
        }
    }
}
