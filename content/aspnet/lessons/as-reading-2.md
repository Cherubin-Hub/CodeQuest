---
title: Fix the DI Lifetime & Missing 404 Bug
kind: theory_practice
xp: 15
---
=== theory
This broken API registers `NoteStore` as `AddTransient` — wiping out created notes on every new request! It also returns `200 null` instead of `404 NotFound` when an ID doesn't exist.
=== task
Fix both bugs in `Program.cs`:
1. Change `builder.Services.AddTransient<NoteStore>();` to `builder.Services.AddSingleton<NoteStore>();`.
2. In `GET /notes/{id}`: return `Results.NotFound()` when `note is null` instead of `Results.Ok(note)`.
=== hint
Only changing those two lines makes posted notes persist across requests and unknown IDs return `404`!
=== starter
public record NoteItem(int Id, string Body);
public record CreateBody(string Body);

public class NoteStore {
  private readonly List<NoteItem> _notes = new List<NoteItem>();
  public NoteItem Add(string body) {
    var n = new NoteItem(_notes.Count + 1, body);
    _notes.Add(n);
    return n;
  }
  public NoteItem? Get(int id) => _notes.FirstOrDefault(n => n.Id == id);
}

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddTransient<NoteStore>();
var app = builder.Build();

app.MapPost("/notes", (NoteStore store, CreateBody dto) => Results.Created("/notes", store.Add(dto.Body)));
app.MapGet("/notes/{id}", (NoteStore store, int id) => {
  var note = store.Get(id);
  return Results.Ok(note);
});

app.Run();
=== solution
public record NoteItem(int Id, string Body);
public record CreateBody(string Body);

public class NoteStore {
  private readonly List<NoteItem> _notes = new List<NoteItem>();
  public NoteItem Add(string body) {
    var n = new NoteItem(_notes.Count + 1, body);
    _notes.Add(n);
    return n;
  }
  public NoteItem? Get(int id) => _notes.FirstOrDefault(n => n.Id == id);
}

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<NoteStore>();
var app = builder.Build();

app.MapPost("/notes", (NoteStore store, CreateBody dto) => Results.Created("/notes", store.Add(dto.Body)));
app.MapGet("/notes/{id}", (NoteStore store, int id) => {
  var note = store.Get(id);
  return note is null ? Results.NotFound() : Results.Ok(note);
});

app.Run();
=== tests
expr | Posted note persists across requests and missing ID returns 404 | (await $req("POST", "/notes", { body: "Remember DI lifetimes" })).status === 201 && (await $req("GET", "/notes/1")).status === 200 && (await $req("GET", "/notes/1")).json().body === "Remember DI lifetimes" && (await $req("GET", "/notes/99")).status === 404
