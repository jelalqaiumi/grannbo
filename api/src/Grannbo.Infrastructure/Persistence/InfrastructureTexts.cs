namespace Grannbo.Infrastructure.Persistence;

public static class InfrastructureTexts
{
    public const string MissingConnectionString = "Anslutningssträngen ConnectionStrings:Grannbo saknas. Sätt miljövariabeln ConnectionStrings__Grannbo, eller starta API:t med docker compose up.";

    public const string DatabaseUnreachable = "Databasen kunde inte nås vid start. Kontrollera att PostgreSQL körs (docker compose up -d db) och att ConnectionStrings:Grannbo stämmer.";
}
