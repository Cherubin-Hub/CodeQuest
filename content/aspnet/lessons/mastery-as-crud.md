---
title: Challenge: Bookmarks Minimal API
kind: mastery
xp: 25
gems: 5
---
=== theory
Build a full CRUD `/api/bookmarks` service using `MapGroup`, records, validation, and `Results`.
=== task
In `Program.cs`:
1. Define `public record Bookmark(int Id, string Title, string Url);` and `public record CreateBookmark(string Title, string Url);`.
2. Seed `1` bookmark (`Id: 1, Title: "DotNet Docs", Url: "https://learn.microsoft.com"`).
3. Use `var group = app.MapGroup("/api/bookmarks");`:
   - `GET /`: returns all bookmarks (`Results.Ok(...)`).
   - `POST /`: validates non-empty `Title` & `Url` starting with `"http"` (`Results.BadRequest()` if invalid), assigns incrementing ID (`nextId++`), returns `Results.Created($"/api/bookmarks/{b.Id}", b)`.
   - `DELETE /{id}`: removes by ID and returns `Results.NoContent()` or `Results.NotFound()`.
=== hint
Use `var nextId = 2;` outside the route lambdas so deleted items never cause duplicate IDs!
=== starter
public record Bookmark(int Id, string Title, string Url);
public record CreateBookmark(string Title, string Url);

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var bookmarks = new List<Bookmark> { new Bookmark(1, "DotNet Docs", "https://learn.microsoft.com") };
var nextId = 2;

// Add MapGroup "/api/bookmarks" with GET /, POST /, DELETE /{id}

app.Run();
=== solution
public record Bookmark(int Id, string Title, string Url);
public record CreateBookmark(string Title, string Url);

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var bookmarks = new List<Bookmark> { new Bookmark(1, "DotNet Docs", "https://learn.microsoft.com") };
var nextId = 2;

var group = app.MapGroup("/api/bookmarks");
group.MapGet("/", () => Results.Ok(bookmarks));

group.MapPost("/", (CreateBookmark dto) => {
  if (string.IsNullOrWhiteSpace(dto.Title) || string.IsNullOrWhiteSpace(dto.Url) || !dto.Url.StartsWith("http")) {
    return Results.BadRequest(new { error = "Valid title and http url required" });
  }
  var item = new Bookmark(nextId++, dto.Title.Trim(), dto.Url.Trim());
  bookmarks.Add(item);
  return Results.Created($"/api/bookmarks/{item.Id}", item);
});

group.MapDelete("/{id}", (int id) => {
  var removed = bookmarks.RemoveAll(b => b.Id == id);
  return removed > 0 ? Results.NoContent() : Results.NotFound();
});

app.Run();
=== tests
expr | Full CRUD lifecycle on /api/bookmarks passes validation, creation, listing, and deletion | (await $req("POST", "/api/bookmarks", { title: "Bad", url: "ftp://x" })).status === 400 && (await $req("POST", "/api/bookmarks", { title: "CodeQuest", url: "https://codequest.dev" })).status === 201 && (await $req("GET", "/api/bookmarks")).json().length === 2 && (await $req("DELETE", "/api/bookmarks/1")).status === 204 && (await $req("DELETE", "/api/bookmarks/1")).status === 404
