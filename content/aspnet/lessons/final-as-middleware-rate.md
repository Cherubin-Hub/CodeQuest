---
title: Challenge: API Rate Limiter Middleware
kind: mastery
xp: 25
gems: 5
---
=== theory
Protect API endpoints from burst traffic by tracking per-path request counts inside middleware and rejecting excess calls with HTTP `429`.
=== task
In `Program.cs`:
1. Maintain `var hits = new Dictionary<string, int>();`.
2. Add `app.Use(async (context, next) => { ... });`:
   - Read `var key = context.Request.Path;`.
   - Count `var count = hits.ContainsKey(key) ? hits[key] + 1 : 1; hits[key] = count;`.
   - Set `context.Response.Headers["X-RateLimit-Count"] = $"{count}";`.
   - If `count > 2`, set `context.Response.StatusCode = 429; await context.Response.WriteAsync("Too Many Requests"); return;`.
   - Otherwise `await next();`.
3. Map `GET /data` returning `new { value = "ok" }`.
=== hint
Notice calling `GET /data` a 3rd time returns `429` with `x-ratelimit-count: "3"`!
=== starter
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var hits = new Dictionary<string, int>();

// Add rate-limiter middleware (limit 2 hits per path, 3rd+ returns 429)

app.MapGet("/data", () => new { value = "ok" });
app.Run();
=== solution
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var hits = new Dictionary<string, int>();

app.Use(async (context, next) => {
  var key = context.Request.Path;
  var count = hits.ContainsKey(key) ? hits[key] + 1 : 1;
  hits[key] = count;
  context.Response.Headers["X-RateLimit-Count"] = $"{count}";
  if (count > 2) {
    context.Response.StatusCode = 429;
    await context.Response.WriteAsync("Too Many Requests");
    return;
  }
  await next();
});

app.MapGet("/data", () => new { value = "ok" });
app.Run();
=== tests
expr | Allows first 2 requests with counter header and blocks 3rd with 429 | (await $req("GET", "/data")).status === 200 && (await $req("GET", "/data")).headers["x-ratelimit-count"] === "2" && (await $req("GET", "/data")).status === 429
