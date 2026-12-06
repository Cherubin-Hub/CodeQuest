---
title: Route Parameters in Minimal APIs
kind: theory_practice
xp: 10
---
=== theory
Capture dynamic path values using `{name}` in your route template, and declare matching handler parameters:
```csharp
app.MapGet("/users/{id}", (int id) => new { id, role = "member" });
```
=== task
In `Program.cs`:
1. `GET /users/{id}` accepts `int id` and returns `new { id, profile = $"User-{id}" }`.
2. `GET /orgs/{org}/repos/{repo}` accepts `string org, string repo` and returns `$"{org}/{repo}"`.
=== hint
Match handler parameter names (`id`, `org`, `repo`) directly to `{id}`, `{org}`, and `{repo}` in the route template!
=== starter
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

// Add /users/{id} and /orgs/{org}/repos/{repo}

app.Run();
=== solution
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/users/{id}", (int id) => new { id, profile = $"User-{id}" });
app.MapGet("/orgs/{org}/repos/{repo}", (string org, string repo) => $"{org}/{repo}");

app.Run();
=== tests
expr | Extracts integer user ID and string org/repo params | (await $req("GET", "/users/42")).json().id === 42 && (await $req("GET", "/users/42")).json().profile === "User-42" && (await $req("GET", "/orgs/dotnet/repos/runtime")).body === "dotnet/runtime"
