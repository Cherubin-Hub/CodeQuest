---
title: POST Bodies & Created()
kind: theory_practice
xp: 10
---
=== theory
Minimal APIs deserialize incoming JSON request bodies straight into C# records or classes automatically:
```csharp
public record CreateNote(string Text);
app.MapPost("/notes", (CreateNote dto) => Results.Created("/notes/1", dto));
```
=== task
In `Program.cs`:
1. Declare `public record CreateTaskDto(string Title);` and `public record TaskItem(int Id, string Title, bool Done = false);`.
2. Add `POST /tasks` taking `CreateTaskDto dto`:
   - If `string.IsNullOrWhiteSpace(dto.Title)`, return `Results.BadRequest(new { error = "Title required" })`.
   - Otherwise create `var item = new TaskItem(tasks.Count + 1, dto.Title.Trim());`, `tasks.Add(item);`, and return `Results.Created($"/tasks/{item.Id}", item)`.
=== hint
Check `string.IsNullOrWhiteSpace(dto.Title)` before creating and adding `item`!
=== starter
public record CreateTaskDto(string Title);
public record TaskItem(int Id, string Title, bool Done = false);

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var tasks = new List<TaskItem>();

app.MapGet("/tasks", () => Results.Ok(tasks));
// Add MapPost /tasks

app.Run();
=== solution
public record CreateTaskDto(string Title);
public record TaskItem(int Id, string Title, bool Done = false);

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var tasks = new List<TaskItem>();

app.MapGet("/tasks", () => Results.Ok(tasks));
app.MapPost("/tasks", (CreateTaskDto dto) => {
  if (string.IsNullOrWhiteSpace(dto.Title)) {
    return Results.BadRequest(new { error = "Title required" });
  }
  var item = new TaskItem(tasks.Count + 1, dto.Title.Trim());
  tasks.Add(item);
  return Results.Created($"/tasks/{item.Id}", item);
});

app.Run();
=== tests
expr | POST /tasks rejects blank title with 400 and creates item with 201 | (await $req("POST", "/tasks", { title: "" })).status === 400 && (() => $req("POST", "/tasks", { title: "Learn .NET" }).then(r => r.status === 201 && r.json().id === 1 && r.headers.location === "/tasks/1"))()
expr | GET /tasks lists newly created item | (await $req("POST", "/tasks", { title: "Ship" }), (await $req("GET", "/tasks")).json().some((t) => t.title === "Ship"))
