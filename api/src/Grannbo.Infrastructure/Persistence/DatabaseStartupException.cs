namespace Grannbo.Infrastructure.Persistence;

public sealed class DatabaseStartupException(string message, Exception? innerException = null) : Exception(message, innerException);
