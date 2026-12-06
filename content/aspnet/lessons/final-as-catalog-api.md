---
title: Challenge: Product Catalog Search API
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `DbContext`, LINQ filtering & sorting, and `ControllerBase` + `DataAnnotations` validation cleanly across files.
=== task
1. In `Models/CatalogItem.cs`: decorate `Title` with `[Required]` and `[StringLength(60, MinimumLength = 2)]`, and `Price` with `[Range(1, 10000)]`.
2. In `Controllers/CatalogController.cs` (`[Route("api/[controller]")]`):
   - Inject `CatalogContext db`.
   - `[HttpGet]`: optional `[FromQuery] string? q`, returning `Ok(list)` sorted by `Price` (`OrderBy(x => x.Price)`) and filtered by `Title.ToLower().Contains(q.ToLower())` if `q` is provided.
   - `[HttpPost]`: check `ModelState.IsValid` (400 if invalid), add & `SaveChanges()`, return `Created($"/api/catalog/{item.Id}", item)`.
=== hint
Notice `OrderBy(x => x.Price).ToList()` keeps the lowest-priced item first!
=== starter
==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<CatalogContext>();
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
app.Run();

==> Models/CatalogItem.cs <==
public class CatalogItem {
  public int Id { get; set; }
  public string Title { get; set; } = "";
  public int Price { get; set; }
}

==> Data/CatalogContext.cs <==
public class CatalogContext : DbContext {
  public DbSet<CatalogItem> Items { get; set; }
}

==> Controllers/CatalogController.cs <==
[ApiController]
[Route("api/[controller]")]
public class CatalogController : ControllerBase {
  // Inject CatalogContext and add [HttpGet] (?q=) and validated [HttpPost]
}
=== solution
==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<CatalogContext>();
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
app.Run();

==> Models/CatalogItem.cs <==
public class CatalogItem {
  public int Id { get; set; }

  [Required]
  [StringLength(60, MinimumLength = 2)]
  public string Title { get; set; } = "";

  [Range(1, 10000)]
  public int Price { get; set; }
}

==> Data/CatalogContext.cs <==
public class CatalogContext : DbContext {
  public DbSet<CatalogItem> Items { get; set; }
}

==> Controllers/CatalogController.cs <==
[ApiController]
[Route("api/[controller]")]
public class CatalogController : ControllerBase {
  private readonly CatalogContext _db;

  public CatalogController(CatalogContext db) {
    _db = db;
  }

  [HttpGet]
  public IActionResult Search([FromQuery] string? q) {
    var rows = _db.Items.ToList();
    if (!string.IsNullOrWhiteSpace(q)) {
      var term = q.Trim().ToLower();
      rows = rows.Where(x => x.Title.ToLower().Contains(term)).ToList();
    }
    return Ok(rows.OrderBy(x => x.Price).ToList());
  }

  [HttpPost]
  public IActionResult Create([FromBody] CatalogItem item) {
    if (!ModelState.IsValid) return BadRequest(ModelState.Errors);
    _db.Items.Add(item);
    _db.SaveChanges();
    return Created($"/api/catalog/{item.Id}", item);
  }
}
=== tests
expr | Validates inputs (400), persists items, filters ?q=, and sorts by Price ascending | (await $req("POST", "/api/catalog", { title: "X", price: 0 })).status === 400 && (await $req("POST", "/api/catalog", { title: "Pro Desk", price: 450 })).status === 201 && (await $req("POST", "/api/catalog", { title: "Mini Desk", price: 180 })).status === 201 && (await $req("GET", "/api/catalog?q=desk")).json()[0].title === "Mini Desk"
