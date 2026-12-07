---
title: Challenge: Telemetry LINQ Pipeline
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine custom methods, lambdas, ValueTuples, and LINQ (`Where`, `OrderByDescending`, `GroupBy`, `Sum`, `FirstOrDefault`) into a **Telemetry LINQ Pipeline**.
=== task
Given `record Metric(string Service, int LatencyMs, bool Ok);`:
1. Write `(int HealthyCount, int TotalLatency, string SlowestHealthy, List<string> ByService) Analyze(List<Metric> metrics)`:
   - Filter healthy metrics (`m.Ok`) into `var healthy = metrics.Where(m => m.Ok).ToList();`.
   - Compute `int totalLatency = healthy.Sum(m => m.LatencyMs);`.
   - Find `string slowest = healthy.OrderByDescending(m => m.LatencyMs).FirstOrDefault()?.Service ?? "none";`.
   - Group ALL `metrics` by `m.Service`, order groups by `g.Key`, and project each to `$"{g.Key}={g.Count(x => x.Ok)}/{g.Count()}"` into `List<string> byService`.
   - Return `(healthy.Count, totalLatency, slowest, byService)`.
2. Run `Analyze` on:
   - `("auth", 40, true)`, `("auth", 90, false)`, `("api", 120, true)`, `("api", 60, true)`, `("db", 30, false)`
3. Print `$"Healthy={res.HealthyCount} Sum={res.TotalLatency} Slowest={res.SlowestHealthy} Services={string.Join(",", res.ByService)}"`.
=== hint
Inside `.GroupBy(m => m.Service).OrderBy(g => g.Key)`, each group `g` supports `g.Count(x => x.Ok)` and `g.Count()`.
=== starter
using System.Collections.Generic;
using System.Linq;

record Metric(string Service, int LatencyMs, bool Ok);

(int HealthyCount, int TotalLatency, string SlowestHealthy, List<string> ByService) Analyze(List<Metric> metrics)
{
    // Build the LINQ pipeline and return the summary tuple
    return (0, 0, "none", new List<string>());
}

var data = new List<Metric>
{
    new("auth", 40, true),
    new("auth", 90, false),
    new("api", 120, true),
    new("api", 60, true),
    new("db", 30, false)
};
var res = Analyze(data);
Console.WriteLine($"Healthy={res.HealthyCount} Sum={res.TotalLatency} Slowest={res.SlowestHealthy} Services={string.Join(",", res.ByService)}");
=== solution
using System.Collections.Generic;
using System.Linq;

record Metric(string Service, int LatencyMs, bool Ok);

(int HealthyCount, int TotalLatency, string SlowestHealthy, List<string> ByService) Analyze(List<Metric> metrics)
{
    var healthy = metrics.Where(m => m.Ok).ToList();
    int totalLatency = healthy.Sum(m => m.LatencyMs);
    string slowest = healthy.OrderByDescending(m => m.LatencyMs).FirstOrDefault()?.Service ?? "none";
    var byService = metrics
        .GroupBy(m => m.Service)
        .OrderBy(g => g.Key)
        .Select(g => $"{g.Key}={g.Count(x => x.Ok)}/{g.Count()}")
        .ToList();
    return (healthy.Count, totalLatency, slowest, byService);
}

var data = new List<Metric>
{
    new("auth", 40, true),
    new("auth", 90, false),
    new("api", 120, true),
    new("api", 60, true),
    new("db", 30, false)
};
var res = Analyze(data);
Console.WriteLine($"Healthy={res.HealthyCount} Sum={res.TotalLatency} Slowest={res.SlowestHealthy} Services={string.Join(",", res.ByService)}");
=== tests
output | Prints pipeline analysis | Healthy=3 Sum=220 Slowest=api Services=api=2/2,auth=1/2,db=0/1
expr | Computes expected pipeline tuple | $var("res").HealthyCount === 3 && $var("res").TotalLatency === 220 && $var("res").SlowestHealthy === "api"
code | Uses Where, Sum, OrderByDescending, FirstOrDefault, and GroupBy | /\.Where\([\s\S]*\.Sum\([\s\S]*\.OrderByDescending\([\s\S]*\.GroupBy\(/
