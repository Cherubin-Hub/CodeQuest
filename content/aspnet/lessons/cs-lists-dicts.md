---
title: List<T> and Dictionary<K, V>
kind: theory_practice
xp: 10
---
=== theory
Two generic collections cover almost all in-memory backend state:
- `var tags = new List<string> { "dotnet", "api" };` (`tags.Add("cs")`, `tags.Count`)
- `var scores = new Dictionary<string, int> { ["ada"] = 95 };` (`scores.TryGetValue("ada", out var val)`)
=== task
1. Create `var tags = new List<string> { "csharp", "web" };` and call `tags.Add("linq");`.
2. Create `var ports = new Dictionary<string, int> { ["http"] = 80, ["https"] = 443 };`.
3. Look up `"https"` safely via `ports.TryGetValue("https", out var port)` and print `$"Count={tags.Count}, HTTPS={port}"`.
=== hint
Remember `if (ports.TryGetValue("https", out var port))` binds `port` cleanly in scope!
=== starter
var tags = new List<string> { "csharp", "web" };
// Add "linq", build ports Dictionary, use TryGetValue("https", out var port), and print
=== solution
var tags = new List<string> { "csharp", "web" };
tags.Add("linq");

var ports = new Dictionary<string, int> { ["http"] = 80, ["https"] = 443 };
if (ports.TryGetValue("https", out var port)) {
  Console.WriteLine($"Count={tags.Count}, HTTPS={port}");
}
=== tests
output | Prints Count=3, HTTPS=443 | Count=3, HTTPS=443
expr | Tags list has 3 items | $var("tags").length === 3 && $var("tags")[2] === "linq"
