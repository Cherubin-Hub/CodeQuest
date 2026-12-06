---
title: LINQ: OrderBy, Any & Sum
kind: theory_practice
xp: 10
---
=== theory
Sort and aggregate collections cleanly with LINQ:
- `.OrderByDescending(x => x.Price)` sorts highest first
- `.Any(x => x.Stock == 0)` tests if any item matches
- `.Sum(x => x.Price)` sums projected numbers
=== task
Given `items` of `record Product(string Name, int Price, int Stock)`:
1. Compute `var topName = items.OrderByDescending(p => p.Price).First().Name;`.
2. Compute `var hasOutOfStock = items.Any(p => p.Stock == 0);`.
3. Compute `var totalValue = items.Sum(p => p.Price * p.Stock);`.
Print `$"{topName} | Out={hasOutOfStock} | Value={totalValue}"`.
=== hint
Notice `$"{hasOutOfStock}"` prints `True` / `False` in C#!
=== starter
public record Product(string Name, int Price, int Stock);

var items = new List<Product> {
  new Product("Mouse", 40, 3),
  new Product("Monitor", 300, 1),
  new Product("Desk", 200, 0),
};

// Compute topName, hasOutOfStock, and totalValue, then print
=== solution
public record Product(string Name, int Price, int Stock);

var items = new List<Product> {
  new Product("Mouse", 40, 3),
  new Product("Monitor", 300, 1),
  new Product("Desk", 200, 0),
};

var topName = items.OrderByDescending(p => p.Price).First().Name;
var hasOutOfStock = items.Any(p => p.Stock == 0);
var totalValue = items.Sum(p => p.Price * p.Stock);

Console.WriteLine($"{topName} | Out={hasOutOfStock} | Value={totalValue}");
=== tests
output | Prints Monitor with Out=True and Value=420 | Monitor | Out=True | Value=420
expr | Computed values match LINQ aggregates | $var("topName") === "Monitor" && $var("hasOutOfStock") === true && $var("totalValue") === 420
