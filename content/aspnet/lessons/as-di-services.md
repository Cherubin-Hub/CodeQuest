---
title: Registering Services With DI
kind: theory_practice
xp: 10
---
=== theory
ASP.NET Core ships a built-in **Dependency Injection (DI)** container on `builder.Services`. Register an interface and implementation before `builder.Build()`, then accept the interface directly in any handler:
```csharp
builder.Services.AddSingleton<IGreeter, Greeter>();
var app = builder.Build();
app.MapGet("/hi", (IGreeter greeter) => greeter.SayHi());
```
=== task
1. Define `interface IClock { string Today(); }` and `class FixedClock : IClock` returning `"2026-12-06"`.
2. Register `builder.Services.AddSingleton<IClock, FixedClock>();`.
3. Map `GET /date` accepting `(IClock clock)` and returning `new { date = clock.Today() }`.
=== hint
Register services BEFORE calling `builder.Build()`!
=== starter
public interface IClock {
  string Today();
}

// Implement FixedClock : IClock

var builder = WebApplication.CreateBuilder(args);
// Register IClock -> FixedClock
var app = builder.Build();

// MapGet /date injecting IClock

app.Run();
=== solution
public interface IClock {
  string Today();
}

public class FixedClock : IClock {
  public string Today() => "2026-12-06";
}

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<IClock, FixedClock>();
var app = builder.Build();

app.MapGet("/date", (IClock clock) => new { date = clock.Today() });

app.Run();
=== tests
expr | DI container registers and injects IClock into /date handler | $hasService("IClock") && (await $req("GET", "/date")).json().date === "2026-12-06"
