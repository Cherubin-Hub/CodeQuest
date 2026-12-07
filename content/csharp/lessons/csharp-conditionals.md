---
title: Conditionals and Ternary Expressions
kind: theory_practice
xp: 10
---
=== theory
Branch in C# with `if` / `else if` / `else`, combine boolean checks with `&&`, `||`, and `!`, or write compact inline branches with the ternary operator `condition ? whenTrue : whenFalse`:
```csharp
string status = attempts >= 3 ? "Locked" : "Active";
```
Remember that in C#, `if` conditions must evaluate to a `bool` (`true` or `false`).
=== task
Write a function `string ClassifyLatency(int ms, bool isAdmin)`:
1. If `ms < 0`, return `"Invalid"`.
2. If `ms <= 100 || isAdmin`, return `"Fast"`.
3. Else if `ms <= 300`, return `"Normal"`.
4. Otherwise return `"Slow"`.
5. Call `Console.WriteLine` for `ClassifyLatency(80, false)`, `ClassifyLatency(250, false)`, and `ClassifyLatency(450, true)`, plus a ternary `var mode = isProd ? "Live" : "Dev";` with `bool isProd = true;`.
=== hint
Keep `ms < 0` first so negative numbers don't fall into `ms <= 100`.
=== starter
bool isProd = true;

string ClassifyLatency(int ms, bool isAdmin)
{
    // Return Invalid, Fast, Normal, or Slow
    return "";
}

// Compute mode with ternary and print ClassifyLatency results
=== solution
bool isProd = true;

string ClassifyLatency(int ms, bool isAdmin)
{
    if (ms < 0) return "Invalid";
    if (ms <= 100 || isAdmin) return "Fast";
    if (ms <= 300) return "Normal";
    return "Slow";
}

var mode = isProd ? "Live" : "Dev";
Console.WriteLine($"{mode}: {ClassifyLatency(80, false)}, {ClassifyLatency(250, false)}, {ClassifyLatency(450, true)}");
=== tests
output | Prints Live: Fast, Normal, Fast | Live: Fast, Normal, Fast
expr | Classifies edge cases properly | $call("ClassifyLatency", -1, true) === "Invalid" && $call("ClassifyLatency", 300, false) === "Normal" && $call("ClassifyLatency", 301, false) === "Slow"
code | Uses ternary operator | /\?[\s\S]*:/
