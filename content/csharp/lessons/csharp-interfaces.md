---
title: Interfaces and Polymorphism
kind: theory_practice
xp: 10
---
=== theory
An `interface` defines a contract of methods and properties that unrelated `class` or `record` types can implement:
```csharp
interface IExportable
{
    string Export();
}

record Note(string Title) : IExportable
{
    public string Export() => $"# {Title}";
}
```
A single class or record can implement multiple interfaces (`: IIdentifiable, IExportable`), and callers can store any implementing object in a `List<IExportable>`.
=== task
1. Define `interface IReportable { string Summary(); }`.
2. Define `record BuildStep(string Name, int Seconds) : IReportable` implementing `public string Summary() => $"{Name} ({Seconds}s)";`.
3. Define `class AlertEvent : IReportable` with constructor `public AlertEvent(string code)` and `public string Summary() => $"ALERT:{code}";`.
4. Store `var items = new List<IReportable> { new BuildStep("Compile", 4), new AlertEvent("DISK_FULL") };`.
5. Use LINQ `.Select(i => i.Summary())` and `string.Join(" | ", ...)` to print `Compile (4s) | ALERT:DISK_FULL`.
=== hint
Both `BuildStep` and `AlertEvent` share `IReportable`, so `List<IReportable>` can hold both and call `.Summary()` polymorphically.
=== starter
using System.Collections.Generic;
using System.Linq;

// Define interface IReportable, record BuildStep, and class AlertEvent

// Store both in List<IReportable> and print joined summaries
=== solution
using System.Collections.Generic;
using System.Linq;

interface IReportable
{
    string Summary();
}

record BuildStep(string Name, int Seconds) : IReportable
{
    public string Summary() => $"{Name} ({Seconds}s)";
}

class AlertEvent : IReportable
{
    private readonly string _code;
    public AlertEvent(string code) { _code = code; }
    public string Summary() => $"ALERT:{_code}";
}

var items = new List<IReportable>
{
    new BuildStep("Compile", 4),
    new AlertEvent("DISK_FULL")
};

Console.WriteLine(string.Join(" | ", items.Select(i => i.Summary())));
=== tests
output | Prints polymorphic interface summaries | Compile (4s) | ALERT:DISK_FULL
expr | Stores two distinct types under IReportable | $var("items").length === 2
code | Defines interface IReportable and implements it twice | /\binterface\s+IReportable\b[\s\S]*:\s*IReportable[\s\S]*:\s*IReportable/
