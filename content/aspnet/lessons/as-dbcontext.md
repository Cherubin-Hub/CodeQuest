---
title: EF Core DbContext & DbSet<T>
kind: theory_practice
xp: 10
---
=== theory
**Entity Framework Core (EF Core)** maps your C# entity classes (`Todo`) to tables via a `DbContext` holding `DbSet<Todo>` properties:
```csharp
public class AppDbContext : DbContext {
  public DbSet<Todo> Todos { get; set; }
}
```
Register with `builder.Services.AddDbContext<AppDbContext>();` and call `.Add(entity)` + `.SaveChanges()`.
=== task
1. In `Data/AppDbContext.cs`: define `class AppDbContext : DbContext` with `public DbSet<Todo> Todos { get; set; }`.
2. In `Program.cs`: register `builder.Services.AddDbContext<AppDbContext>();`, then map `GET /todos` (`db.Todos.ToList()`) and `POST /todos` (`db.Todos.Add(todo); db.SaveChanges(); return Results.Created(...)`).
=== hint
Calling `db.Todos.Add(todo)` assigns an incremental `Id` cleanly!
=== starter
==> Models/Todo.cs <==
public class Todo {
  public int Id { get; set; }
  public string Title { get; set; } = "";
  public bool Done { get; set; }
}

==> Data/AppDbContext.cs <==
// Define class AppDbContext : DbContext with DbSet<Todo> Todos

==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
// Register AppDbContext
var app = builder.Build();

// Add GET /todos and POST /todos using AppDbContext db

app.Run();
=== solution
==> Models/Todo.cs <==
public class Todo {
  public int Id { get; set; }
  public string Title { get; set; } = "";
  public bool Done { get; set; }
}

==> Data/AppDbContext.cs <==
public class AppDbContext : DbContext {
  public DbSet<Todo> Todos { get; set; }
}

==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<AppDbContext>();
var app = builder.Build();

app.MapGet("/todos", (AppDbContext db) => Results.Ok(db.Todos.ToList()));

app.MapPost("/todos", (AppDbContext db, Todo todo) => {
  db.Todos.Add(todo);
  db.SaveChanges();
  return Results.Created($"/todos/{todo.Id}", todo);
});

app.Run();
=== tests
expr | DbContext persists new Todo with auto-assigned Id and returns via GET | (await $req("POST", "/todos", { title: "Configure EF Core" })).status === 201 && (await $req("GET", "/todos")).json()[0].id === 1 && (await $req("GET", "/todos")).json()[0].title === "Configure EF Core"
