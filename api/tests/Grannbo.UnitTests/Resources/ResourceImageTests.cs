using Grannbo.Domain.Resources;
using Xunit;

namespace Grannbo.UnitTests.Resources;

public sealed class ResourceImageTests
{
    [Fact]
    public void Keeps_every_field_from_AddImage()
    {
        var resourceId = Guid.Parse("e1000000-0000-4000-8000-000000000001");
        var imageId = Guid.Parse("e2000000-0000-4000-8000-000000000002");
        var resource = new Resource(resourceId, Guid.Parse("e3000000-0000-4000-8000-000000000003"), ResourceType.Sauna, "Bastun", "Bastu.", 4, "Kvällar");
        resource.AddImage(Guid.Parse("e2000000-0000-4000-8000-000000000022"), "/first.jpg", "Först", 10, 20, "image/png");

        var image = resource.AddImage(imageId, "https://cdn.example/bastu.avif", "Bastun med fönster", 1600, 900, "image/avif");

        Assert.Equal(imageId, image.Id);
        Assert.Equal(resourceId, image.ResourceId);
        Assert.Equal("https://cdn.example/bastu.avif", image.Url);
        Assert.Equal("Bastun med fönster", image.AltText);
        Assert.Equal(1600, image.Width);
        Assert.Equal(900, image.Height);
        Assert.Equal("image/avif", image.ContentType);
        Assert.Equal(1, image.Position);
    }
}
