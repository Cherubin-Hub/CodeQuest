---
title: Reading an Order Error Handler
kind: theory_practice
xp: 10
---
=== theory
Production C# services separate custom exceptions (`Exceptions.cs`), validation logic (`OrderService.cs`), and caller error recovery (`Program.cs`).
=== task
Read `Exceptions.cs` and `OrderService.cs`, then complete `Program.cs`:
1. Create `var svc = new OrderService();` and add `"SKU-1"` with stock `3` (`svc.Stock["SKU-1"] = 3;`).
2. Call `svc.PlaceOrder("SKU-1", 5)` inside `try / catch (OutOfStockException ex)` and print `$"OutOfStock: {ex.Message}"`.
3. Call `int remaining = svc.PlaceOrder("SKU-1", 2);` and print `$"Remaining={remaining}"`.
=== hint
Notice `OutOfStockException` is thrown when `qty > Stock[sku]` in `OrderService.PlaceOrder`.
=== starter
==> Exceptions.cs <==
using System;

public class OutOfStockException : Exception
{
    public OutOfStockException(string sku, int requested, int available)
        : base($"{sku} needs {requested}, only {available} left") { }
}

==> OrderService.cs <==
using System;
using System.Collections.Generic;

public class OrderService
{
    public Dictionary<string, int> Stock { get; } = new();

    public int PlaceOrder(string sku, int qty)
    {
        if (qty <= 0) throw new ArgumentException("Quantity must be positive");
        if (!Stock.TryGetValue(sku, out var available)) throw new KeyNotFoundException($"Unknown SKU: {sku}");
        if (qty > available) throw new OutOfStockException(sku, qty, available);
        Stock[sku] = available - qty;
        return Stock[sku];
    }
}

==> Program.cs <==
using System;

var svc = new OrderService();
svc.Stock["SKU-1"] = 3;

// Catch OutOfStockException for qty 5, then place a valid order for qty 2
=== solution
==> Exceptions.cs <==
using System;

public class OutOfStockException : Exception
{
    public OutOfStockException(string sku, int requested, int available)
        : base($"{sku} needs {requested}, only {available} left") { }
}

==> OrderService.cs <==
using System;
using System.Collections.Generic;

public class OrderService
{
    public Dictionary<string, int> Stock { get; } = new();

    public int PlaceOrder(string sku, int qty)
    {
        if (qty <= 0) throw new ArgumentException("Quantity must be positive");
        if (!Stock.TryGetValue(sku, out var available)) throw new KeyNotFoundException($"Unknown SKU: {sku}");
        if (qty > available) throw new OutOfStockException(sku, qty, available);
        Stock[sku] = available - qty;
        return Stock[sku];
    }
}

==> Program.cs <==
using System;

var svc = new OrderService();
svc.Stock["SKU-1"] = 3;

try
{
    svc.PlaceOrder("SKU-1", 5);
}
catch (OutOfStockException ex)
{
    Console.WriteLine($"OutOfStock: {ex.Message}");
}

int remaining = svc.PlaceOrder("SKU-1", 2);
Console.WriteLine($"Remaining={remaining}");
=== tests
output | Catches OutOfStockException and updates remaining stock | OutOfStock: SKU-1 needs 5, only 3 left\nRemaining=1
expr | Updates stock after valid order | $var("remaining") === 1 && $var("svc").Stock["SKU-1"] === 1
code | Catches OutOfStockException | /catch\s*\(\s*OutOfStockException\b/
