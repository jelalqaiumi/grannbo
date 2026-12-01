using Grannbo.Domain.Resources;
using Xunit;

namespace Grannbo.UnitTests.Resources;

public sealed class ResourceRuleTests
{
    [Fact]
    public void Keeps_every_field_from_AddRule()
    {
        var resourceId = Guid.Parse("f1000000-0000-4000-8000-000000000001");
        var ruleId = Guid.Parse("f2000000-0000-4000-8000-000000000002");
        var resource = new Resource(resourceId, Guid.Parse("f3000000-0000-4000-8000-000000000003"), ResourceType.PartyRoom, "Festlokalen", "Lokal.", 40, "Kvällar");
        resource.AddRule(Guid.Parse("f2000000-0000-4000-8000-000000000022"), "RequiresApproval", "{}");

        var rule = resource.AddRule(ruleId, "BookingWindow", """{ "months": 3 }""");

        Assert.Equal(ruleId, rule.Id);
        Assert.Equal(resourceId, rule.ResourceId);
        Assert.Equal("BookingWindow", rule.RuleType);
        Assert.Equal("""{ "months": 3 }""", rule.Parameters);
        Assert.Equal(1, rule.Position);
    }
}
