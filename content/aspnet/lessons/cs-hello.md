---
title: Hello, C# and .NET
kind: theory_practice
xp: 10
---
=== theory
Modern **.NET** (`Program.cs`) runs top-level statements immediately — no mandatory `class Program { static void Main(...) }` boilerplate needed for small programs or Minimal APIs:
```csharp
Console.WriteLine("Hello, .NET!");
```
=== task
Write C# statements in `Program.cs` printing two lines:
1. `ASP.NET Core Ready`
2. `Welcome to C#`
=== hint
Call `Console.WriteLine("...");` twice in order.
=== starter
// Print both welcome lines with Console.WriteLine
=== solution
Console.WriteLine("ASP.NET Core Ready");
Console.WriteLine("Welcome to C#");
=== tests
output | Prints both welcome lines | ASP.NET Core Ready\nWelcome to C#
code | Uses Console.WriteLine | /Console\.WriteLine\s*\(/
