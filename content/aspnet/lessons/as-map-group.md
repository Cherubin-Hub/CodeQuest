---
title: Route Organization With MapGroup
kind: theory_practice
xp: 10
---
=== theory
Instead of repeating `"/api/v1/items"` on every endpoint, group routes under one prefix with `app.MapGroup("/api/v1/items")`:
```csharp
var todos = app.MapGroup("/api/todos");
todos.MapGet("/", () => Results.Ok(list));
todos.MapGet("/{id}", (int id) => ...);
```
=== task
In `Program.cs`:
1. Create `var api = app.MapGroup("/api/items");`.
2. Register `api.MapGet("/", ...)` returning all `items`, and `api.MapGet("/{id}", (int id) => ...)` returning `Results.Ok(item)` or `Results.NotFound()`.
=== hint
Notice paths inside `api` omit `"/api/items"` and start at `"/"` and `"/{id}"`!
=== starter
public record Item(int Id, string Name);

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var items = new List<Item> { new Item(1, "Keyboard"), new Item(2, "Monitor") };

// Create MapGroup "/api/items" and map "/" and "/{id}"

app.Run();
=== solution
public record Item(int Id, string Name);

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var items = new List<Item> { new Item(1, "Keyboard"), new Item(2, "Monitor") };

var api = app.MapGroup("/api/items");
api.MapGet("/", () => Results.Ok(items));
api.MapGet("/{id}", (int id) => {
  var hit = items.FirstOrDefault(x => x.Id == id);
  return hit is null ? Results.NotFound() : Results.Ok(hit);
});

app.Run();
=== tests
expr | Grouped routes serve /api/items and /api/items/2 | (await $req("GET", "/api/items")).json().length === 2 && (await $req("GET", "/api/items/2")).json().name === "Monitor" && (await $req("GET", "/api/items/9")).status === 404
code | Uses app.MapGroup | /app\.MapGroup\s*\(/
