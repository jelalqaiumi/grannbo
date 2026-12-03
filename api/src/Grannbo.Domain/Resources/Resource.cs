using System.Text.Json;
using System.Text.RegularExpressions;

namespace Grannbo.Domain.Resources;

public sealed class Resource
{
    private static readonly Regex LocalUrlCharacters = new(@"\A/[A-Za-z0-9._~/-]+\z");
    private static readonly Regex JsonbUnsafeEscape = new(@"\\u(0000|d[89a-f][0-9a-f]{2})", RegexOptions.IgnoreCase);

    private readonly List<ResourceImage> _images = [];
    private readonly List<ResourceRule> _rules = [];

    public Resource(Guid id, Guid associationId, ResourceType type, string name, string description, int capacity, string openingHours)
    {
        DomainGuard.NotEmpty(id, "Lokalens id får inte vara tomt.");
        DomainGuard.NotEmpty(associationId, "Föreningens id får inte vara tomt.");
        if (!Enum.IsDefined(type))
        {
            throw new DomainException("Okänd lokaltyp.");
        }

        DomainGuard.Text(name, 100, "Lokalens namn får inte vara tomt.", "Lokalens namn får vara högst 100 tecken.");
        DomainGuard.Text(description, 2000, "Lokalens beskrivning får inte vara tom.", "Lokalens beskrivning får vara högst 2000 tecken.");
        if (capacity < 1)
        {
            throw new DomainException("Kapaciteten måste vara minst 1.");
        }

        DomainGuard.Text(openingHours, 200, "Öppettiderna får inte vara tomma.", "Öppettiderna får vara högst 200 tecken.");
        Id = id;
        AssociationId = associationId;
        Type = type;
        Name = name;
        Description = description;
        Capacity = capacity;
        OpeningHours = openingHours;
    }

    public Guid Id { get; }

    public Guid AssociationId { get; }

    public ResourceType Type { get; }

    public string Name { get; }

    public string Description { get; }

    public int Capacity { get; }

    public string OpeningHours { get; }

    public IReadOnlyList<ResourceImage> Images => _images;

    public IReadOnlyList<ResourceRule> Rules => _rules;

    public ResourceImage AddImage(Guid id, string url, string altText, int width, int height, string contentType)
    {
        DomainGuard.NotEmpty(id, "Bildens id får inte vara tomt.");
        DomainGuard.Text(url, 2048, "Bildens adress får inte vara tom.", "Bildens adress får vara högst 2048 tecken.");
        if (url.StartsWith("https://", StringComparison.Ordinal) || url.StartsWith("http://", StringComparison.Ordinal))
        {
            if (!IsValidWebUrl(url))
            {
                throw new DomainException("Bildens adress är inte en giltig webbadress.");
            }
        }
        else if (url.StartsWith('/'))
        {
            if (!IsValidLocalUrl(url))
            {
                throw new DomainException("En adress på den egna webbplatsen får bara innehålla a–z, A–Z, 0–9 och . _ ~ / -, utan // och ..");
            }
        }
        else
        {
            throw new DomainException("Bildens adress måste börja med https://, http:// eller /.");
        }

        DomainGuard.Text(altText, 300, "Bilden måste ha en alt-text.", "Bildens alt-text får vara högst 300 tecken.");
        if (width < 1)
        {
            throw new DomainException("Bildens bredd måste vara minst 1 px.");
        }

        if (height < 1)
        {
            throw new DomainException("Bildens höjd måste vara minst 1 px.");
        }

        if (contentType is not ("image/avif" or "image/webp" or "image/jpeg" or "image/png"))
        {
            throw new DomainException("Bildformatet stöds inte.");
        }

        var image = new ResourceImage(id, Id, url, altText, width, height, contentType, _images.Count);
        _images.Add(image);
        return image;
    }

    public ResourceRule AddRule(Guid id, string ruleType, string parametersJson)
    {
        DomainGuard.NotEmpty(id, "Regelns id får inte vara tomt.");
        DomainGuard.Text(ruleType, 50, "Regeltypen får inte vara tom.", "Regeltypen får vara högst 50 tecken.");
        if (!IsJsonObject(parametersJson))
        {
            throw new DomainException("Regelns parametrar måste vara ett JSON-objekt.");
        }

        if (JsonbUnsafeEscape.IsMatch(parametersJson))
        {
            throw new DomainException("Regelns parametrar får inte innehålla nolltecken eller surrogattecken som escape.");
        }

        using (var document = JsonDocument.Parse(parametersJson))
        {
            if (HasUnstorableNumber(document.RootElement))
            {
                throw new DomainException("Ett tal i regelns parametrar får ha högst 30 tecken och ingen exponent (e eller E).");
            }
        }

        var rule = new ResourceRule(id, Id, ruleType, parametersJson, _rules.Count);
        _rules.Add(rule);
        return rule;
    }

    private static bool IsValidWebUrl(string url) =>
        Uri.TryCreate(url, UriKind.Absolute, out _)
        && !url.Any(c => char.IsWhiteSpace(c) || char.IsControl(c) || c == '\\');

    private static bool IsValidLocalUrl(string url) =>
        LocalUrlCharacters.IsMatch(url)
        && !url.Contains("//", StringComparison.Ordinal)
        && !url.Contains("/../", StringComparison.Ordinal)
        && !url.EndsWith("/..", StringComparison.Ordinal);

    // jsonb lagrar tal som numeric; ett tal med exponent eller fler än 30 tecken kan överskrida gränserna (D167).
    private static bool HasUnstorableNumber(JsonElement element) => element.ValueKind switch
    {
        JsonValueKind.Object => element.EnumerateObject().Any(p => HasUnstorableNumber(p.Value)),
        JsonValueKind.Array => element.EnumerateArray().Any(HasUnstorableNumber),
        JsonValueKind.Number => IsUnstorableNumber(element.GetRawText()),
        _ => false,
    };

    private static bool IsUnstorableNumber(string raw) =>
        raw.Length > 30 || raw.Contains('e', StringComparison.Ordinal) || raw.Contains('E', StringComparison.Ordinal);

    private static bool IsJsonObject(string? json)
    {
        if (json is null)
        {
            return false;
        }

        try
        {
            using var document = JsonDocument.Parse(json);
            return document.RootElement.ValueKind == JsonValueKind.Object;
        }
        catch (Exception ex) when (ex is JsonException or ArgumentException)
        {
            return false;
        }
    }
}
