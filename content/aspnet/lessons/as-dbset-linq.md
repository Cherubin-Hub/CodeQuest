---
title: Querying, Updating & Deleting With DbSet<T>
kind: theory_practice
xp: 10
---
=== theory
Once your entities live in a `DbSet<T>`, query and mutate records cleanly using:
- `db.Products.Find(id)` -> finds by primary key or returns `null`
- `db.Products.Where(p => p.InStock).OrderBy(p => p.Name).ToList()`
- `db.Products.Remove(entity); db.SaveChanges();`
=== task
In `Program.cs` (given seeded `StoreContext`):
1. `GET /products`: filter `InStock` (`?inStock=true` only returns `p.InStock`) and order by `Name`.
2. `GET /products/{id}`: look up `db.Products.Find(id)`, return `Ok` or `NotFound`.
3. `DELETE /products/{id}`: find by ID, return `NotFound` if null, else `db.Products.Remove(item); db.SaveChanges(); return Results.NoContent();`.
=== hint
Notice `db.Products.Find(id)` checks the entity's `Id` property cleanly!
=== starter
==> Models/Product.cs <==
public class Product {
  public int Id { get; set; }
  public string Name { get; set; } = "";
  public bool InStock { get; set; }
}

==> Data/StoreContext.cs <==
public class StoreContext : DbContext {
  public DbSet<Product> Products { get; set; }
}

==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<StoreContext>();
var app = builder.Build();

var seedDb = app.Services.GetService(typeof(StoreContext));
// Handler logic below:

app.MapGet("/products", (StoreContext db, bool? inStock) => {
  return Results.Ok(db.Products.ToList());
});

app.MapPost("/products", (StoreContext db, Product p) => {
  db.Products.Add(p);
  db.SaveChanges();
  return Results.Created($"/products/{p.Id}", p);
});

// Add GET /products/{id} and DELETE /products/{id}

app.Run();
=== solution
==> Models/Product.cs <==
public class Product {
  public int Id { get; set; }
  public string Name { get; set; } = "";
  public bool InStock { get; set; }
}

==> Data/StoreContext.cs <==
public class StoreContext : DbContext {
  public DbSet<Product> Products { get; set; }
}

==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<StoreContext>();
var app = builder.Build();

app.MapGet("/products", (StoreContext db, bool? inStock) => {
  var list = inStock == true
    ? db.Products.Where(p => p.InStock).OrderBy(p => p.Name).ToList()
    : db.Products.OrderBy(p => p.Name).ToList();
  return Results.Ok(list);
});

app.MapPost("/products", (StoreContext db, Product p) => {
  db.Products.Add(p);
  db.SaveChanges();
  return Results.Created($"/products/{p.Id}", p);
});

app.MapGet("/products/{id}", (StoreContext db, int id) => {
  var item = db.Products.Find(id);
  return item is null ? Results.NotFound() : Results.Ok(item);
});

app.MapDelete("/products/{id}", (StoreContext db, int id) => {
  var item = db.Products.Find(id);
  if (item is null) return Results.NotFound();
  db.Products.Remove(item);
  db.SaveChanges();
  return Results.NoContent();
});

app.Run();
=== tests
expr | DbSet adds, filters inStock, finds by ID, and deletes cleanly | (await $req("POST", "/products", { name: "Keyboard", inStock: true })).status === 201 && (await $req("POST", "/products", { name: "Stand", inStock: false })).status === 201 && (await $req("GET", "/products?inStock=true")).json().length === 1 && (await $req("GET", "/products/1")).json().name === "Keyboard" && (await $req("DELETE", "/products/1")).status === 204 && (await $req("GET", "/products/1")).status === 404
