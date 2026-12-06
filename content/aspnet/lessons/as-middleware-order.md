---
title: Pipeline Order & Short-Circuiting
kind: theory_practice
xp: 10
---
=== theory
Middleware runs in the exact order registered on `app`. Any middleware can **short-circuit** the pipeline by setting `StatusCode` and skipping `await next()` — for example, checking an `X-Api-Key` header!
=== task
In `Program.cs`:
1. First `app.Use`: trace header `context.Response.Headers["X-Step-1"] = "ok"; await next();`.
2. Second `app.Use`: guard `/admin`: if `context.Request.Path == "/admin"` and `!context.Request.Headers.TryGetValue("x-api-key", out var key) || key != "secret"`, set `context.Response.StatusCode = 401; await context.Response.WriteAsync("Unauthorized"); return;`. Otherwise call `await next();`.
3. Map `GET /public` (`"Public OK"`) and `GET /admin` (`"Admin OK"`).
=== hint
Compare lowercase `"x-api-key"` cleanly on `context.Request.Headers`!
=== starter
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

// Register X-Step-1 middleware and /admin API-key guard middleware

app.MapGet("/public", () => "Public OK");
app.MapGet("/admin", () => "Admin OK");
app.Run();
=== solution
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.Use(async (context, next) => {
  context.Response.Headers["X-Step-1"] = "ok";
  await next();
});

app.Use(async (context, next) => {
  if (context.Request.Path == "/admin") {
    if (!context.Request.Headers.TryGetValue("x-api-key", out var key) || key != "secret") {
      context.Response.StatusCode = 401;
      await context.Response.WriteAsync("Unauthorized");
      return;
    }
  }
  await next();
});

app.MapGet("/public", () => "Public OK");
app.MapGet("/admin", () => "Admin OK");
app.Run();
=== tests
expr | /public passes while /admin requires x-api-key: secret | (await $req("GET", "/public")).body === "Public OK" && (await $req("GET", "/admin")).status === 401 && (await $req("GET", "/admin", null, { "x-api-key": "secret" })).status === 200 && (await $req("GET", "/admin", null, { "x-api-key": "secret" })).body === "Admin OK"
