namespace Grannbo.Infrastructure.Persistence;

public static class PostgresConstraints
{
    public const string SlotStartUnique = "IX_Bookings_ResourceId_StartUtc_Active";

    public const string SlotOverlapExclusion = "EX_Bookings_ResourceId_Period_Active";

    public const string UniqueViolation = "23505";

    public const string ExclusionViolation = "23P01";
}
