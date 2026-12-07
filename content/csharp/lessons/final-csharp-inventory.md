---
title: Challenge: Warehouse Inventory Record
kind: mastery
xp: 25
gems: 5
---
=== theory
Unite `record` immutability, `with` expressions, computed properties, and defensive exceptions into a **Warehouse Inventory** system.
=== task
1. Define `record StockItem(string Sku, string Name, int Qty, decimal UnitPrice)`:
   - Computed property `public decimal TotalValue => Qty * UnitPrice;`
   - `public StockItem Restock(int amount)`: if `amount <= 0`, `throw new ArgumentException("Invalid restock");`; return `this with { Qty = Qty + amount };`.
   - `public StockItem Sell(int amount)`: if `amount <= 0`, `throw new ArgumentException("Invalid qty");`; if `amount > Qty`, `throw new InvalidOperationException("Out of stock");`; return `this with { Qty = Qty - amount };`.
2. In `Program.cs`:
   - Create `var initial = new StockItem("DK-1", "Desk", 5, 120m);`.
   - Compute `var updated = initial.Restock(3).Sell(2);` (`Qty = 6`, `TotalValue = 720m`).
   - Call `updated.Sell(20)` inside `try / catch (InvalidOperationException ex)` and print `$"Error: {ex.Message}"`.
   - Compute `decimal diff = updated.TotalValue - initial.TotalValue;`.
   - Print `$"Updated={updated.Qty} Initial={initial.Qty} Diff={diff}"`.
=== hint
Use `this with { Qty = Qty + amount }` inside `Restock` and `this with { Qty = Qty - amount }` inside `Sell` so `initial` remains immutable.
=== starter
using System;

record StockItem(string Sku, string Name, int Qty, decimal UnitPrice)
{
    // Add TotalValue, Restock(int amount), and Sell(int amount)
}

var initial = new StockItem("DK-1", "Desk", 5, 120m);
// Restock 3, sell 2, catch selling 20, and print summary
=== solution
using System;

record StockItem(string Sku, string Name, int Qty, decimal UnitPrice)
{
    public decimal TotalValue => Qty * UnitPrice;

    public StockItem Restock(int amount)
    {
        if (amount <= 0) throw new ArgumentException("Invalid restock");
        return this with { Qty = Qty + amount };
    }

    public StockItem Sell(int amount)
    {
        if (amount <= 0) throw new ArgumentException("Invalid qty");
        if (amount > Qty) throw new InvalidOperationException("Out of stock");
        return this with { Qty = Qty - amount };
    }
}

var initial = new StockItem("DK-1", "Desk", 5, 120m);
var updated = initial.Restock(3).Sell(2);

try
{
    updated.Sell(20);
}
catch (InvalidOperationException ex)
{
    Console.WriteLine($"Error: {ex.Message}");
}

decimal diff = updated.TotalValue - initial.TotalValue;
Console.WriteLine($"Updated={updated.Qty} Initial={initial.Qty} Diff={diff}");
=== tests
output | Catches Out of stock and preserves immutable record | Error: Out of stock\nUpdated=6 Initial=5 Diff=120
expr | Keeps initial untouched and updates copy | $var("initial").Qty === 5 && $var("updated").Qty === 6 && $var("diff") === 120
code | Uses record, with expression, and InvalidOperationException | /\brecord\s+StockItem\b[\s\S]*\bwith\s*\{[\s\S]*InvalidOperationException/
