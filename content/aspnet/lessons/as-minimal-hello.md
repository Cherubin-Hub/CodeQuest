---
title: Your First Minimal API
kind: theory_practice
xp: 10
---
=== theory
**ASP.NET Core Minimal APIs** let you build fast HTTP services right inside `Program.cs` in just a few lines:
```csharp
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/", () => "Hello, ASP.NET Core!");

app.Run();
```
=== task
Complete `Program.cs`:
1. `GET /` returns `"Welcome to CodeQuest .NET"`.
2. `GET /health` returns an anonymous JSON object `new { status = "ok", runtime = "dotnet" }`.
3. Call `app.Run();`.
=== hint
Remember anonymous objects (`new { status = "ok" }`) serialize cleanly to JSON automatically!
=== starter
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

// Add MapGet for "/" and "/health"

app.Run();
=== solution
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/", () => "Welcome to CodeQuest .NET");
app.MapGet("/health", () => new { status = "ok", runtime = "dotnet" });

app.Run();
=== tests
expr | GET / returns welcome text | (await $req("GET", "/")).status === 200 && (await $req("GET", "/")).body === "Welcome to CodeQuest .NET"
expr | GET /health returns ok JSON | (() => $req("GET", "/health").then(r => r.json().status === "ok" && r.json().runtime === "dotnet"))()
