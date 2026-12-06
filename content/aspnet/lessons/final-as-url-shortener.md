---
title: Challenge: URL Shortener Service
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `Dictionary<string, string>`, DI `Singleton`, Minimal API validation, and `Results` into a **URL Shortener Service**.
=== task
1. Implement `ShortenerService` (registered Singleton) with `Create(string targetUrl)` returning a code (`"s" + (_urls.Count + 1)`) and `Resolve(string code)` returning `string?`.
2. In `Program.cs`:
   - `POST /shorten` taking `ShortenInput(string Url)`: return `Results.BadRequest()` unless `dto.Url.StartsWith("http")`; otherwise `Results.Created($"/go/{code}", new { code, url = dto.Url })`.
   - `GET /go/{code}`: return `Results.Ok(new { code, url = target })` if found, else `Results.NotFound()`.
=== hint
Use `TryGetValue(code, out var val)` inside `ShortenerService.Resolve(string code)`.
=== starter
public record ShortenInput(string Url);

public class ShortenerService {
  private readonly Dictionary<string, string> _urls = new Dictionary<string, string>();
  public string Create(string targetUrl) => "";
  public string? Resolve(string code) => null;
}

var builder = WebApplication.CreateBuilder(args);
// Register ShortenerService and build
var app = builder.Build();

// Add POST /shorten and GET /go/{code}

app.Run();
=== solution
public record ShortenInput(string Url);

public class ShortenerService {
  private readonly Dictionary<string, string> _urls = new Dictionary<string, string>();

  public string Create(string targetUrl) {
    var code = "s" + (_urls.Count + 1);
    _urls[code] = targetUrl;
    return code;
  }

  public string? Resolve(string code) {
    if (_urls.TryGetValue(code, out var url)) return url;
    return null;
  }
}

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<ShortenerService>();
var app = builder.Build();

app.MapPost("/shorten", (ShortenerService svc, ShortenInput dto) => {
  if (string.IsNullOrWhiteSpace(dto.Url) || !dto.Url.StartsWith("http")) {
    return Results.BadRequest(new { error = "Invalid URL" });
  }
  var code = svc.Create(dto.Url);
  return Results.Created($"/go/{code}", new { code, url = dto.Url });
});

app.MapGet("/go/{code}", (ShortenerService svc, string code) => {
  var target = svc.Resolve(code);
  return target is null ? Results.NotFound() : Results.Ok(new { code, url = target });
});

app.Run();
=== tests
expr | Shortens valid URL, rejects invalid URL (400), and resolves /go/{code} + 404 | (await $req("POST", "/shorten", { url: "not-a-url" })).status === 400 && (() => $req("POST", "/shorten", { url: "https://dotnet.microsoft.com" }).then(r => r.status === 201 && r.json().code === "s1"))() && (await $req("GET", "/go/s1")).json().url === "https://dotnet.microsoft.com" && (await $req("GET", "/go/none")).status === 404
