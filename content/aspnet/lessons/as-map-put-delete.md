---
title: PUT Updates & DELETE Removal
kind: theory_practice
xp: 10
---
=== theory
Complete CRUD endpoints cleanly with `app.MapPut` and `app.MapDelete`:
- On `PUT`, find the matching item, update it (`item with { ... }` or mutate), and return `Results.Ok(...)` or `Results.NotFound()`.
- On `DELETE`, remove it and return `Results.NoContent()` (`204`) or `Results.NotFound()`.
=== task
In `Program.cs`, given seeded `notes`:
1. `PUT /notes/{id}` taking `(int id, UpdateNote dto)`: replace matching note using `dto.Text` and return `Results.Ok(updated)` (or `Results.NotFound()` if missing).
2. `DELETE /notes/{id}` taking `int id`: remove matching note (via `RemoveAll`) and return `Results.NoContent()` when removed > 0 or `Results.NotFound()` when 0.
=== hint
Remember `notes.FindIndex` or looping by index lets you swap an immutable `record` inside `notes` cleanly — or `notes.RemoveAll(n => n.Id == id)` returns the deleted count!
=== starter
public record Note(int Id, string Text);
public record UpdateNote(string Text);

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var notes = new List<Note> { new Note(1, "Initial Note") };

app.MapGet("/notes", () => Results.Ok(notes));
// Add MapPut /notes/{id} and MapDelete /notes/{id}

app.Run();
=== solution
public record Note(int Id, string Text);
public record UpdateNote(string Text);

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var notes = new List<Note> { new Note(1, "Initial Note") };

app.MapGet("/notes", () => Results.Ok(notes));

app.MapPut("/notes/{id}", (int id, UpdateNote dto) => {
  var existing = notes.FirstOrDefault(n => n.Id == id);
  if (existing is null) return Results.NotFound();
  var updated = existing with { Text = dto.Text };
  notes.Remove(existing);
  notes.Add(updated);
  return Results.Ok(updated);
});

app.MapDelete("/notes/{id}", (int id) => {
  var removed = notes.RemoveAll(n => n.Id == id);
  return removed > 0 ? Results.NoContent() : Results.NotFound();
});

app.Run();
=== tests
expr | PUT updates text and DELETE returns 204 then 404 | (await $req("PUT", "/notes/1", { text: "Updated" })).json().text === "Updated" && (await $req("PUT", "/notes/99", { text: "x" })).status === 404 && (await $req("DELETE", "/notes/1")).status === 204 && (await $req("DELETE", "/notes/1")).status === 404
