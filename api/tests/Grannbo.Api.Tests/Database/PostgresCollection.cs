using Xunit;

namespace Grannbo.Api.Tests.Database;

// Test utan databas (hälsa, ProblemDetails, projektreferenser) ligger utanför samlingen och påverkas inte om Docker saknas.
[CollectionDefinition("Postgres")]
public sealed class PostgresCollection : ICollectionFixture<PostgresFixture>;
