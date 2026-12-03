using Grannbo.Infrastructure;
using Grannbo.Infrastructure.Persistence;
using Serilog;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSerilog((services, lc) => lc
    .ReadFrom.Configuration(builder.Configuration)
    .ReadFrom.Services(services)
    .Enrich.FromLogContext());

builder.Services.AddProblemDetails(options => options.CustomizeProblemDetails = context =>
{
    if (context.ProblemDetails.Status == StatusCodes.Status404NotFound)
    {
        context.ProblemDetails.Title = ProblemTexts.NotFoundTitle;
    }
    else if (context.ProblemDetails.Status == StatusCodes.Status500InternalServerError)
    {
        context.ProblemDetails.Title = ProblemTexts.InternalServerErrorTitle;
    }
});

builder.Services.AddHealthChecks();

builder.Services.AddGrannboInfrastructure();

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseSerilogRequestLogging();
app.MapHealthChecks("/health");

try
{
    app.Run();
    return 0;
}
catch (DatabaseStartupException ex)
{
    Console.Error.WriteLine(ex.Message);
    return 1;
}
