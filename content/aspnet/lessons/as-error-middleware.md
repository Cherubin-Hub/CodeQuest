---
title: Exception-Handling Middleware
kind: theory_practice
xp: 15
---
=== theory
Wrap `await next()` inside a `try / catch` in an outer error middleware so unhandled exceptions across ANY downstream route return clean JSON `500` instead of crashing!
=== task
In `Program.cs`:
1. Add outer `app.Use` wrapping `await next();` in `try { await next(); } catch (Exception ex) { context.Response.StatusCode = 500; await context.Response.WriteAsync($"{{\"error\":\"{ex.Message}\"}}"); }`.
2. Map `GET /boom` throwing `new InvalidOperationException("Database offline")` and `GET /ok` returning `"Healthy"`.
=== hint
Notice `try { await next(); } catch (Exception ex)` catches downstream errors cleanly!
=== starter
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

// Add exception-catching middleware around await next()

app.MapGet("/ok", () => "Healthy");
app.MapGet("/boom", () => {
  throw new InvalidOperationException("Database offline");
});
app.Run();
=== solution
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.Use(async (context, next) => {
  try {
    await next();
  } catch (Exception ex) {
    context.Response.StatusCode = 500;
    await context.Response.WriteAsync($"{{\"error\":\"{ex.Message}\"}}");
  }
});

app.MapGet("/ok", () => "Healthy");
app.MapGet("/boom", () => {
  throw new InvalidOperationException("Database offline");
});
app.Run();
=== tests
expr | Catches thrown exception into HTTP 500 JSON error while /ok returns 200 | (await $req("GET", "/ok")).status === 200 && (await $req("GET", "/boom")).status === 500 && (await $req("GET", "/boom")).json().error === "Database offline"
