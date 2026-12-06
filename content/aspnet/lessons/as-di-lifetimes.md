---
title: DI Lifetimes: Singleton vs Scoped vs Transient
kind: theory_practice
xp: 10
---
=== theory
Choosing the right DI lifetime controls how often instances are created:
- **`AddSingleton`**: one shared instance for the entire app lifetime (great for caches or counters)
- **`AddScoped`**: one fresh instance per HTTP request
- **`AddTransient`**: brand-new instance every time it's requested
=== task
1. Keep `class HitCounter` (holds `int Total = 0;` and `Next()` returning `++Total`) and `class RequestTag` (holds `int Seq` or increments static tracker).
2. Register `HitCounter` as `Singleton` (`AddSingleton<HitCounter>()`) and `RequestContext` as `Scoped` (`AddScoped<RequestContext>()`), where `RequestContext.Hits` starts at `0` on every new request!
3. Wire `GET /stats`: increment `counter.Next()` and `reqCtx.Mark()`, returning `new { appTotal = counter.Current(), reqCount = reqCtx.Count }`.
=== hint
Notice across two `GET /stats` calls: `appTotal` climbs (`1` → `2`), while `reqCount` stays `1` on each fresh request!
=== starter
public class HitCounter {
  private int _count = 0;
  public int Next() { _count++; return _count; }
  public int Current() => _count;
}

public class RequestContext {
  public int Count = 0;
  public int Mark() { Count++; return Count; }
}

var builder = WebApplication.CreateBuilder(args);
// Register HitCounter (Singleton) and RequestContext (Scoped)
var app = builder.Build();

app.MapGet("/stats", (HitCounter counter, RequestContext reqCtx) => {
  counter.Next();
  reqCtx.Mark();
  return new { appTotal = counter.Current(), reqCount = reqCtx.Count };
});

app.Run();
=== solution
public class HitCounter {
  private int _count = 0;
  public int Next() { _count++; return _count; }
  public int Current() => _count;
}

public class RequestContext {
  public int Count = 0;
  public int Mark() { Count++; return Count; }
}

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<HitCounter>();
builder.Services.AddScoped<RequestContext>();
var app = builder.Build();

app.MapGet("/stats", (HitCounter counter, RequestContext reqCtx) => {
  counter.Next();
  reqCtx.Mark();
  return new { appTotal = counter.Current(), reqCount = reqCtx.Count };
});

app.Run();
=== tests
expr | Singleton counter persists across requests while Scoped context resets per request | (await $req("GET", "/stats")).json().appTotal === 1 && (() => $req("GET", "/stats").then(r => r.json().appTotal === 2 && r.json().reqCount === 1))()
