---
title: Hello, C#
kind: theory_practice
xp: 10
---
=== theory
Modern C# supports **top-level statements** in `Program.cs` (so you can write executable code directly without boilerplate) as well as the classic `class Program { static void Main(string[] args) { ... } }` entry point:
```csharp
using System;

Console.WriteLine("Hello, World!");
Console.Write("Done!");
```
- `Console.WriteLine(...)` prints text followed by a newline.
- `Console.Write(...)` prints inline without adding a newline.
- Every statement ends with a semicolon `;`, and comments use `//` or `/* ... */`.
=== task
In `Program.cs`:
1. Print `C# Ready` on its own line using `Console.WriteLine(...)`.
2. On the next line, use `Console.Write("Welcome ")` followed by `Console.WriteLine("to CodeQuest")` so they combine into `Welcome to CodeQuest`.
=== hint
Call `Console.WriteLine("C# Ready");`, then `Console.Write("Welcome ");` and `Console.WriteLine("to CodeQuest");`.
=== starter
using System;

// Print C# Ready, then combine Welcome and to CodeQuest on the second line
=== solution
using System;

Console.WriteLine("C# Ready");
Console.Write("Welcome ");
Console.WriteLine("to CodeQuest");
=== tests
output | Prints both welcome lines | C# Ready\nWelcome to CodeQuest
code | Uses Console.WriteLine and Console.Write | /Console\.WriteLine\s*\([\s\S]*Console\.Write\s*\(/
