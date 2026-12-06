---
title: Model Binding ([FromRoute], [FromQuery], [FromBody])
kind: theory_practice
xp: 10
---
=== theory
Explicit binding attributes clarify exactly where each controller parameter comes from:
- `[FromRoute]`: URL segments (`{org}`)
- `[FromQuery]`: query strings (`?limit=5`)
- `[FromBody]`: JSON request payload
=== task
In `Controllers/ReportsController.cs`:
1. Add `[HttpPost("{org}/export")]` action `Export([FromRoute] string org, [FromQuery] string? format, [FromBody] ExportOptions opts)`.
2. Return `Ok(new { org, format = format ?? "csv", includeArchived = opts.IncludeArchived })`.
=== hint
Make sure `[FromRoute] string org`, `[FromQuery] string? format`, and `[FromBody] ExportOptions opts` match the request URL & JSON keys!
=== starter
==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
app.Run();

==> Controllers/ReportsController.cs <==
public record ExportOptions(bool IncludeArchived);

[ApiController]
[Route("api/[controller]")]
public class ReportsController : ControllerBase {
  // Add [HttpPost("{org}/export")] action using [FromRoute], [FromQuery], [FromBody]
}
=== solution
==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
app.Run();

==> Controllers/ReportsController.cs <==
public record ExportOptions(bool IncludeArchived);

[ApiController]
[Route("api/[controller]")]
public class ReportsController : ControllerBase {
  [HttpPost("{org}/export")]
  public IActionResult Export([FromRoute] string org, [FromQuery] string? format, [FromBody] ExportOptions opts) {
    return Ok(new { org, format = format ?? "csv", includeArchived = opts.IncludeArchived });
  }
}
=== tests
expr | Binds route, query, and JSON body cleanly | (() => $req("POST", "/api/reports/acme/export?format=json", { includeArchived: true }).then(r => r.status === 200 && r.json().org === "acme" && r.json().format === "json" && r.json().includeArchived === true))()
