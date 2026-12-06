---
title: Refactor Repeated Routes With MapGroup
kind: theory_practice
xp: 15
---
=== theory
This working API repeats `"/api/v1/todos"` across all three route mappings. Group them cleanly under `var group = app.MapGroup("/api/v1/todos");` without altering any endpoint behavior!
=== task
Refactor `Program.cs` to use `var api = app.MapGroup("/api/v1/todos");` and move `MapGet`, `MapPost`, and `MapDelete` onto `api` (`"/"` and `"/{id}"`).
=== hint
Remember paths on `api` omit `"/api/v1/todos"` completely!
=== starter
public record TaskDto(int Id, string Title);
public record NewTaskDto(string Title);

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var items = new List<TaskDto> { new TaskDto(1, "Refactor API") };

app.MapGet("/api/v1/todos", () => Results.Ok(items));
app.MapPost("/api/v1/todos", (NewTaskDto dto) => {
  var item = new TaskDto(items.Count + 1, dto.Title);
  items.Add(item);
  return Results.Created($"/api/v1/todos/{item.Id}", item);
});
app.MapDelete("/api/v1/todos/{id}", (int id) => items.RemoveAll(x => x.Id == id) > 0 ? Results.NoContent() : Results.NotFound());

app.Run();
=== solution
public record TaskDto(int Id, string Title);
public record NewTaskDto(string Title);

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var items = new List<TaskDto> { new TaskDto(1, "Refactor API") };

var api = app.MapGroup("/api/v1/todos");
api.MapGet("/", () => Results.Ok(items));
api.MapPost("/", (NewTaskDto dto) => {
  var item = new TaskDto(items.Count + 1, dto.Title);
  items.Add(item);
  return Results.Created($"/api/v1/todos/{item.Id}", item);
});
api.MapDelete("/{id}", (int id) => items.RemoveAll(x => x.Id == id) > 0 ? Results.NoContent() : Results.NotFound());

app.Run();
=== tests
code | Uses app.MapGroup("/api/v1/todos") | /app\.MapGroup\s*\(\s*["']\/api\/v1\/todos["']\s*\)/
expr | All grouped endpoints continue serving /api/v1/todos cleanly | (await $req("GET", "/api/v1/todos")).json().length === 1 && (await $req("POST", "/api/v1/todos", { title: "Ship" })).status === 201 && (await $req("DELETE", "/api/v1/todos/1")).status === 204
