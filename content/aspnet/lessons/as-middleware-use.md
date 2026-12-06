---
title: Middleware With app.Use
kind: theory_practice
xp: 10
---
=== theory
Middleware forms an execution pipeline around your endpoints. Register custom middleware cleanly using `app.Use(async (context, next) => { ... await next(); });`:
- Set response headers before or after `await next()`
- Read `context.Request.Method` and `context.Request.Path`
=== task
In `Program.cs`:
1. Register middleware calling `context.Response.Headers["X-Served-By"] = "AspNetCore";` and `await next();`.
2. Add `app.MapGet("/hello", () => "Hi Middleware");`.
=== hint
Place `app.Use(...)` BEFORE your route handlers cleanly!
=== starter
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

// Add app.Use middleware setting X-Served-By header

app.MapGet("/hello", () => "Hi Middleware");
app.Run();
=== solution
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.Use(async (context, next) => {
  context.Response.Headers["X-Served-By"] = "AspNetCore";
  await next();
});

app.MapGet("/hello", () => "Hi Middleware");
app.Run();
=== tests
expr | Middleware attaches x-served-by header alongside endpoint response | (() => $req("GET", "/hello").then(r => r.headers["x-served-by"] === "AspNetCore" && r.body === "Hi Middleware"))()
