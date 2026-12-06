## Minimal APIs Basics
```csharp
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/items/{id}", (int id, string? filter) => Results.Ok(new { id, filter }));
app.Run();
```
- Return typed HTTP status codes via `Results.Ok()`, `Results.Created()`, `Results.NotFound()`, `Results.BadRequest()`, and `Results.NoContent()`.
