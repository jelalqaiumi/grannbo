using Grannbo.Infrastructure.Persistence;
using Xunit;

namespace Grannbo.Api.Tests.Infrastructure.Persistence;

public sealed class InfrastructureTextsTests
{
    [Fact]
    public void Texts_are_the_ones_in_14_3()
    {
        Assert.Equal(
            "Anslutningssträngen ConnectionStrings:Grannbo saknas. Sätt miljövariabeln ConnectionStrings__Grannbo, eller starta API:t med docker compose up.",
            InfrastructureTexts.MissingConnectionString);
        Assert.Equal(
            "Databasen kunde inte nås vid start. Kontrollera att PostgreSQL körs (docker compose up -d db) och att ConnectionStrings:Grannbo stämmer.",
            InfrastructureTexts.DatabaseUnreachable);
    }
}
