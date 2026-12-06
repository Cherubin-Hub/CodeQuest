---
title: Query Strings in Handlers
kind: theory_practice
xp: 10
---
=== theory
Any simple handler parameter NOT in the route template is automatically bound from the URL query string (`?q=...&limit=...`):
```csharp
app.MapGet("/search", (string? q) => new { query = q ?? "all" });
```
=== task
In `Program.cs`, wire `GET /courses` taking `string? level, string? q`:
- Filter `courses` (`List<Course>`) where `level == null` OR `c.Level == level` (case-insensitive via `c.Level.ToLower() == level.ToLower()`) AND `q == null` OR `c.Title.ToLower().Contains(q.ToLower())`.
- Return the filtered list via `.ToList()`.
=== hint
Chain `.Where(...)` checks using `string.IsNullOrWhiteSpace(level)` safely!
=== starter
public record Course(int Id, string Title, string Level);

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var courses = new List<Course> {
  new Course(1, "C# Basics", "Beginner"),
  new Course(2, "EF Core Deep Dive", "Intermediate"),
  new Course(3, "Minimal APIs", "Beginner"),
};

// MapGet /courses accepting optional string? level and string? q

app.Run();
=== solution
public record Course(int Id, string Title, string Level);

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var courses = new List<Course> {
  new Course(1, "C# Basics", "Beginner"),
  new Course(2, "EF Core Deep Dive", "Intermediate"),
  new Course(3, "Minimal APIs", "Beginner"),
};

app.MapGet("/courses", (string? level, string? q) =>
  courses
    .Where(c => string.IsNullOrWhiteSpace(level) || c.Level.ToLower() == level.ToLower())
    .Where(c => string.IsNullOrWhiteSpace(q) || c.Title.ToLower().Contains(q.ToLower()))
    .ToList()
);

app.Run();
=== tests
expr | Filters courses cleanly by ?level=beginner and ?q=api | (await $req("GET", "/courses")).json().length === 3 && (await $req("GET", "/courses?level=beginner")).json().length === 2 && (await $req("GET", "/courses?level=beginner&q=api")).json()[0].title === "Minimal APIs"
