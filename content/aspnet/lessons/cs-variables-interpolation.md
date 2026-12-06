---
title: Types, var & String Interpolation
kind: theory_practice
xp: 10
---
=== theory
C# is statically typed, yet lets local variables infer their type cleanly via `var`:
- `string framework = "ASP.NET Core";`
- `var port = 5000;`
- `$"Running {framework} on {port}"` interpolates expressions cleanly inside `$"..."` strings
- Use null-coalescing `??` when working with nullable values (`string?`).
=== task
In `Program.cs`:
1. Declare `var appName = "CodeQuest API";`, `int version = 9;`, and `string? region = null;`.
2. Compute `var activeRegion = region ?? "us-east";`.
3. Print `$"{appName} v{version} ({activeRegion})"` using string interpolation.
=== hint
Use `region ?? "us-east"` and `Console.WriteLine($"{appName} v{version} ({activeRegion})");`.
=== starter
var appName = "CodeQuest API";
int version = 9;
string? region = null;

// Set activeRegion with ?? and print interpolated line
=== solution
var appName = "CodeQuest API";
int version = 9;
string? region = null;
var activeRegion = region ?? "us-east";

Console.WriteLine($"{appName} v{version} ({activeRegion})");
=== tests
output | Prints formatted status string | CodeQuest API v9 (us-east)
code | Uses $ string interpolation and ?? | /\?\?[\s\S]*\$"/
expr | Stores expected variables | $var("version") === 9 && $var("activeRegion") === "us-east"
