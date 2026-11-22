FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY global.json Directory.Build.props Directory.Packages.props ./
COPY src/Grannbo.Domain/Grannbo.Domain.csproj src/Grannbo.Domain/packages.lock.json src/Grannbo.Domain/
COPY src/Grannbo.Application/Grannbo.Application.csproj src/Grannbo.Application/packages.lock.json src/Grannbo.Application/
COPY src/Grannbo.Infrastructure/Grannbo.Infrastructure.csproj src/Grannbo.Infrastructure/packages.lock.json src/Grannbo.Infrastructure/
COPY src/Grannbo.Api/Grannbo.Api.csproj src/Grannbo.Api/packages.lock.json src/Grannbo.Api/
RUN dotnet restore src/Grannbo.Api/Grannbo.Api.csproj --locked-mode
COPY src/ src/
RUN dotnet publish src/Grannbo.Api/Grannbo.Api.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app/publish .
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "Grannbo.Api.dll"]
