---
title: Recap: Weather & Forecast Minimal API
kind: mastery
xp: 20
gems: 4
---
=== theory
Combine Minimal API route params, query strings, LINQ filtering, and `Results.Ok` / `Results.NotFound`.
=== task
In `Program.cs`:
1. `GET /forecasts`: accepts optional `int? minTemp` filtering `forecasts.Where(f => minTemp is null || f.TempC >= minTemp).ToList()` wrapped in `Results.Ok(...)`.
2. `GET /forecasts/{city}`: looks up case-insensitive `f.City.ToLower() == city.ToLower()` returning `Results.Ok(hit)` or `Results.NotFound()`.
=== hint
Notice `Results.Ok(...)` and `Results.NotFound()` share a single clean expression body when returning `IResult`!
=== starter
public record Forecast(string City, int TempC);

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var forecasts = new List<Forecast> {
  new Forecast("Seattle", 14),
  new Forecast("Tokyo", 22),
  new Forecast("Austin", 31),
};

// Implement /forecasts and /forecasts/{city}

app.Run();
=== solution
public record Forecast(string City, int TempC);

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var forecasts = new List<Forecast> {
  new Forecast("Seattle", 14),
  new Forecast("Tokyo", 22),
  new Forecast("Austin", 31),
};

app.MapGet("/forecasts", (int? minTemp) =>
  Results.Ok(forecasts.Where(f => minTemp is null || f.TempC >= minTemp).ToList())
);

app.MapGet("/forecasts/{city}", (string city) => {
  var hit = forecasts.FirstOrDefault(f => f.City.ToLower() == city.ToLower());
  return hit is null ? Results.NotFound() : Results.Ok(hit);
});

app.Run();
=== tests
expr | Filters forecasts by minTemp=20 and looks up city case-insensitively with 404 fallback | (await $req("GET", "/forecasts?minTemp=20")).json().length === 2 && (await $req("GET", "/forecasts/tokyo")).json().tempC === 22 && (await $req("GET", "/forecasts/mars")).status === 404
