namespace Grannbo.Api.Tests.Database;

// Namngivna tidsgränser för databastesterna (14.10).
public static class TestTimeouts
{
    public static readonly TimeSpan ContainerStart = TimeSpan.FromSeconds(120);

    public static readonly TimeSpan Migration = TimeSpan.FromSeconds(60);

    public static readonly TimeSpan Request = TimeSpan.FromSeconds(30);

    public const int ConcurrencyTestMs = 300_000;

    public static readonly TimeSpan ExitCodeRead = TimeSpan.FromSeconds(2);
}
