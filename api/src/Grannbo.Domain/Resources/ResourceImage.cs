namespace Grannbo.Domain.Resources;

public sealed class ResourceImage
{
    internal ResourceImage(Guid id, Guid resourceId, string url, string altText, int width, int height, string contentType, int position)
    {
        Id = id;
        ResourceId = resourceId;
        Url = url;
        AltText = altText;
        Width = width;
        Height = height;
        ContentType = contentType;
        Position = position;
    }

    public Guid Id { get; }

    public Guid ResourceId { get; }

    public string Url { get; }

    public string AltText { get; }

    public int Width { get; }

    public int Height { get; }

    public string ContentType { get; }

    public int Position { get; }
}
