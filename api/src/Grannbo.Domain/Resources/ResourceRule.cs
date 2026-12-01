namespace Grannbo.Domain.Resources;

public sealed class ResourceRule
{
    internal ResourceRule(Guid id, Guid resourceId, string ruleType, string parameters, int position)
    {
        Id = id;
        ResourceId = resourceId;
        RuleType = ruleType;
        Parameters = parameters;
        Position = position;
    }

    public Guid Id { get; }

    public Guid ResourceId { get; }

    public string RuleType { get; }

    public string Parameters { get; }

    public int Position { get; }
}
