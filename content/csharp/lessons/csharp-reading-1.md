---
title: Reading a Multi-File Catalog
kind: theory_practice
xp: 10
---
=== theory
When reading a multi-file C# project, inspect model files like `Models.cs` first to see which `record`s, computed properties, and methods are already available to `Program.cs`.
=== task
Read `Models.cs` and `Program.cs`, then complete `Program.cs`:
1. Filter `catalog` to items where `p.Stock > 0` using `.Where(...)` into `var available`.
2. Sum `TotalValue` across `available` using `.Sum(p => p.TotalValue)` into `decimal grandTotal`.
3. Print `$"Available: {available.Count}, Value: {grandTotal}"`.
=== hint
`Product` in `Models.cs` already defines the computed property `TotalValue => Price * Stock`.
=== starter
==> Models.cs <==
public record Product(string Name, decimal Price, int Stock)
{
    public decimal TotalValue => Price * Stock;
}

==> Program.cs <==
using System;
using System.Collections.Generic;
using System.Linq;

var catalog = new List<Product>
{
    new("Keyboard", 80m, 2),
    new("Monitor", 300m, 0),
    new("Mouse", 40m, 3)
};

// Filter in-stock products with Where, compute grandTotal with Sum, and print summary
=== solution
==> Models.cs <==
public record Product(string Name, decimal Price, int Stock)
{
    public decimal TotalValue => Price * Stock;
}

==> Program.cs <==
using System;
using System.Collections.Generic;
using System.Linq;

var catalog = new List<Product>
{
    new("Keyboard", 80m, 2),
    new("Monitor", 300m, 0),
    new("Mouse", 40m, 3)
};

var available = catalog.Where(p => p.Stock > 0).ToList();
decimal grandTotal = available.Sum(p => p.TotalValue);
Console.WriteLine($"Available: {available.Count}, Value: {grandTotal}");
=== tests
output | Prints Available: 2, Value: 280 | Available: 2, Value: 280
expr | Computes available count and grandTotal | $var("available").length === 2 && $var("grandTotal") === 280
code | Uses LINQ Where and Sum | /\.Where\([\s\S]*\.Sum\(/
