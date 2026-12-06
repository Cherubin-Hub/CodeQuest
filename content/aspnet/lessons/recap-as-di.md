---
title: Recap: Dependency-Injected Inventory API
kind: mastery
xp: 20
gems: 4
---
=== theory
Combine `Services/InventoryService.cs` + `Program.cs` constructor/handler DI + `Results` status codes into an injected **Inventory Service**.
=== task
1. In `Services/InventoryService.cs`: define `IInventoryService` + `InventoryService` with seeded items `("KB-1", 10)` and `("MS-2", 4)`, exposing `Find(string sku)` returning `StockItem?` and `Reserve(string sku, int qty)` returning `bool` (`false` if missing or `qty > Stock`, else decrements `Stock` and returns `true`).
2. In `Program.cs`: register `IInventoryService` as Singleton and wire `GET /stock/{sku}` (`200` or `404`) and `POST /stock/{sku}/reserve?qty=2` (`200` updated item or `400`).
=== hint
Notice `Reserve` returns `false` cleanly when `qty <= 0` or `qty > item.Stock`!
=== starter
==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
// Register IInventoryService -> InventoryService
var app = builder.Build();

app.MapGet("/stock/{sku}", (string sku, IInventoryService inv) => {
  var item = inv.Find(sku);
  return item is null ? Results.NotFound() : Results.Ok(item);
});

app.MapPost("/stock/{sku}/reserve", (string sku, int qty, IInventoryService inv) => {
  if (!inv.Reserve(sku, qty)) return Results.BadRequest(new { error = "Insufficient stock" });
  return Results.Ok(inv.Find(sku));
});

app.Run();

==> Services/InventoryService.cs <==
public class StockItem {
  public string Sku { get; set; } = "";
  public int Stock { get; set; }
}

public interface IInventoryService {
  StockItem? Find(string sku);
  bool Reserve(string sku, int qty);
}

// Implement InventoryService
=== solution
==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<IInventoryService, InventoryService>();
var app = builder.Build();

app.MapGet("/stock/{sku}", (string sku, IInventoryService inv) => {
  var item = inv.Find(sku);
  return item is null ? Results.NotFound() : Results.Ok(item);
});

app.MapPost("/stock/{sku}/reserve", (string sku, int qty, IInventoryService inv) => {
  if (!inv.Reserve(sku, qty)) return Results.BadRequest(new { error = "Insufficient stock" });
  return Results.Ok(inv.Find(sku));
});

app.Run();

==> Services/InventoryService.cs <==
public class StockItem {
  public string Sku { get; set; } = "";
  public int Stock { get; set; }
}

public interface IInventoryService {
  StockItem? Find(string sku);
  bool Reserve(string sku, int qty);
}

public class InventoryService : IInventoryService {
  private readonly List<StockItem> _items = new List<StockItem> {
    new StockItem { Sku = "KB-1", Stock = 10 },
    new StockItem { Sku = "MS-2", Stock = 4 },
  };

  public StockItem? Find(string sku) => _items.FirstOrDefault(i => i.Sku == sku);

  public bool Reserve(string sku, int qty) {
    var item = Find(sku);
    if (item is null || qty <= 0 || item.Stock < qty) return false;
    item.Stock -= qty;
    return true;
  }
}
=== tests
expr | Reserves valid qty (10 -> 7), blocks over-reserve (400), and returns 404 for unknown SKU | (await $req("GET", "/stock/UNKNOWN")).status === 404 && (await $req("POST", "/stock/KB-1/reserve?qty=3")).json().stock === 7 && (await $req("POST", "/stock/KB-1/reserve?qty=20")).status === 400
