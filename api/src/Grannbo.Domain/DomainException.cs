using System.Globalization;

namespace Grannbo.Domain;

public sealed class DomainException(string message) : Exception(message);

internal static class DomainGuard
{
    internal static void NotEmpty(Guid id, string message)
    {
        if (id == Guid.Empty)
        {
            throw new DomainException(message);
        }
    }

    internal static void Utc(DateTimeOffset time)
    {
        if (time.Offset != TimeSpan.Zero)
        {
            throw new DomainException("Tiden måste anges i UTC.");
        }
    }

    internal static void Text(string? value, int max, string emptyMessage, string tooLongMessage)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            throw new DomainException(emptyMessage);
        }

        if (value.Length > 10 * max || new StringInfo(value).LengthInTextElements > max)
        {
            throw new DomainException(tooLongMessage);
        }
    }
}
