---
title: ApiController & Route Attributes
kind: theory_practice
xp: 10
---
=== theory
Beyond Minimal APIs, ASP.NET Core supports structured **Controllers** subclassing `ControllerBase`:
```csharp
[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase {
  [HttpGet]
  public IActionResult Check() => Ok(new { ok = true });
}
```
Notice `[controller]` is replaced automatically with `"health"`. Wire controllers in `Program.cs` with `builder.Services.AddControllers();` and `app.MapControllers();`.
=== task
1. In `Controllers/ProductsController.cs`, add `[ApiController]`, `[Route("api/[controller]")]`, and `public class ProductsController : ControllerBase` with `[HttpGet] public IActionResult GetAll()` returning `Ok(new { count = 2, category = "hardware" })`.
2. In `Program.cs`, ensure `builder.Services.AddControllers();` and `app.MapControllers();` are wired.
=== hint
Notice `ProductsController` maps `[controller]` -> `"products"`, so `[HttpGet]` serves `GET /api/products`!
=== starter
==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
// Register controllers
var app = builder.Build();
// Map controllers
app.Run();

==> Controllers/ProductsController.cs <==
// Add [ApiController], [Route("api/[controller]")], class ProductsController : ControllerBase
=== solution
==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
app.Run();

==> Controllers/ProductsController.cs <==
[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase {
  [HttpGet]
  public IActionResult GetAll() {
    return Ok(new { count = 2, category = "hardware" });
  }
}
=== tests
expr | Controller responds at /api/products with JSON ok payload | (await $req("GET", "/api/products")).status === 200 && (await $req("GET", "/api/products")).json().category === "hardware"
