---
title: Challenge: Department Budget Ledger
kind: mastery
xp: 25
gems: 5
---
=== theory
Unite `interface`, `record`, LINQ (`GroupBy`, `Sum`, `OrderByDescending`), and `ArgumentException` validation into a **Department Budget Ledger**.
=== task
1. Define `interface IEntry { string Dept { get; } decimal SignedAmount { get; } }`.
2. Define `record Expense(string Dept, decimal Amount) : IEntry` where `SignedAmount => -Amount;` and `record Allocation(string Dept, decimal Amount) : IEntry` where `SignedAmount => Amount;`.
3. Write `class BudgetLedger`:
   - `private readonly List<IEntry> _entries = new();`
   - `public void Record(IEntry entry)`: if `entry is Allocation a && a.Amount <= 0m` or `entry is Expense e && e.Amount <= 0m`, `throw new ArgumentException("Amount must be positive");`; add to `_entries`.
   - `public decimal NetBalance() => _entries.Sum(x => x.SignedAmount);`
   - `public List<string> DeptBalances()`: group `_entries` by `x.Dept`, compute `Sum(x => x.SignedAmount)` per group, order descending by that sum, and project each to `$"{g.Key}:{g.Sum(x => x.SignedAmount)}"`.
4. Add:
   - `Allocation("ENG", 1000m)`, `Expense("ENG", 350m)`
   - `Allocation("OPS", 500m)`, `Expense("OPS", 100m)`
   - Attempt `ledger.Record(new Expense("OPS", -5m))` inside `try / catch (ArgumentException ex)` and print `$"Rejected: {ex.Message}"`.
5. Print `$"Net={ledger.NetBalance()} Depts={string.Join(",", ledger.DeptBalances())}"`.
=== hint
Use pattern matching (`entry is Allocation a && a.Amount <= 0m`) inside `Record` to validate amounts cleanly.
=== starter
using System;
using System.Collections.Generic;
using System.Linq;

interface IEntry
{
    string Dept { get; }
    decimal SignedAmount { get; }
}

// Define Expense, Allocation, and BudgetLedger

var ledger = new BudgetLedger();
// Record entries, catch invalid expense, and print Net + DeptBalances
=== solution
using System;
using System.Collections.Generic;
using System.Linq;

interface IEntry
{
    string Dept { get; }
    decimal SignedAmount { get; }
}

record Expense(string Dept, decimal Amount) : IEntry
{
    public decimal SignedAmount => -Amount;
}

record Allocation(string Dept, decimal Amount) : IEntry
{
    public decimal SignedAmount => Amount;
}

class BudgetLedger
{
    private readonly List<IEntry> _entries = new();

    public void Record(IEntry entry)
    {
        if ((entry is Allocation a && a.Amount <= 0m) || (entry is Expense e && e.Amount <= 0m))
        {
            throw new ArgumentException("Amount must be positive");
        }
        _entries.Add(entry);
    }

    public decimal NetBalance() => _entries.Sum(x => x.SignedAmount);

    public List<string> DeptBalances() => _entries
        .GroupBy(x => x.Dept)
        .OrderByDescending(g => g.Sum(x => x.SignedAmount))
        .Select(g => $"{g.Key}:{g.Sum(x => x.SignedAmount)}")
        .ToList();
}

var ledger = new BudgetLedger();
ledger.Record(new Allocation("ENG", 1000m));
ledger.Record(new Expense("ENG", 350m));
ledger.Record(new Allocation("OPS", 500m));
ledger.Record(new Expense("OPS", 100m));

try
{
    ledger.Record(new Expense("OPS", -5m));
}
catch (ArgumentException ex)
{
    Console.WriteLine($"Rejected: {ex.Message}");
}

Console.WriteLine($"Net={ledger.NetBalance()} Depts={string.Join(",", ledger.DeptBalances())}");
=== tests
output | Rejects invalid expense and summarizes department balances | Rejected: Amount must be positive\nNet=1050 Depts=ENG:650,OPS:400
expr | Computes expected NetBalance | $var("ledger")._entries.length === 4
code | Uses interface, records, GroupBy, OrderByDescending, and ArgumentException | /\binterface\s+IEntry\b[\s\S]*\.GroupBy\([\s\S]*\.OrderByDescending\([\s\S]*ArgumentException/
