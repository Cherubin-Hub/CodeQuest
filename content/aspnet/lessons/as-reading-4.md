---
title: Add Middleware Auth Guard to Existing API
kind: theory_practice
xp: 15
---
=== theory
Instead of copying token checks into every endpoint, add one auth guard middleware protecting write verbs (`POST`, `DELETE`) while leaving read-only `GET` endpoints public!
=== task
In `Program.cs`, insert `app.Use(async (context, next) => { ... });` before the routes:
- If `context.Request.Method != "GET"` and `(!context.Request.Headers.TryGetValue("authorization", out var token) || token != "Bearer dev-secret")`, set `context.Response.StatusCode = 401; await context.Response.WriteAsync("Unauthorized"); return;`.
- Otherwise call `await next();`.
=== hint
Notice `GET /articles` keeps working anonymously while `POST /articles` requires header `"authorization": "Bearer dev-secret"`.
=== starter
public record Article(int Id, string Title);
public record CreateArticle(string Title);

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var list = new List<Article> { new Article(1, "Public Post") };

// Add auth guard middleware for non-GET requests

app.MapGet("/articles", () => Results.Ok(list));
app.MapPost("/articles", (CreateArticle dto) => {
  var a = new Article(list.Count + 1, dto.Title);
  list.Add(a);
  return Results.Created($"/articles/{a.Id}", a);
});

app.Run();
=== solution
public record Article(int Id, string Title);
public record CreateArticle(string Title);

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var list = new List<Article> { new Article(1, "Public Post") };

app.Use(async (context, next) => {
  if (context.Request.Method != "GET") {
    if (!context.Request.Headers.TryGetValue("authorization", out var token) || token != "Bearer dev-secret") {
      context.Response.StatusCode = 401;
      await context.Response.WriteAsync("Unauthorized");
      return;
    }
  }
  await next();
});

app.MapGet("/articles", () => Results.Ok(list));
app.MapPost("/articles", (CreateArticle dto) => {
  var a = new Article(list.Count + 1, dto.Title);
  list.Add(a);
  return Results.Created($"/articles/{a.Id}", a);
});

app.Run();
=== tests
expr | Allows anonymous GET, blocks unauthorized POST with 401, and allows authorized POST | (await $req("GET", "/articles")).status === 200 && (await $req("POST", "/articles", { title: "Blocked" })).status === 401 && (await $req("POST", "/articles", { title: "Allowed" }, { authorization: "Bearer dev-secret" })).status === 201
