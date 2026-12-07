---
title: Recap: Order Basket Aggregator
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `List<T>`, `Dictionary<K, V>`, `HashSet<T>`, and ValueTuples into an **Order Basket Aggregator**.
=== task
Write `(int TotalQty, int UniqueItems, string TopItem) AggregateOrders(List<(string Item, int Qty)> orders)`:
1. Accumulate total quantities per item in a `Dictionary<string, int> totals` (using `GetValueOrDefault`) and track unique item names in a `HashSet<string> unique`.
2. Sum `TotalQty` across all orders, find `UniqueItems = unique.Count`, and determine `TopItem` (the item with the highest accumulated quantity).
3. Return `(totalQty, unique.Count, topItem)`.
4. Test with `new List<(string, int)> { ("pen", 2), ("book", 5), ("pen", 4), ("tape", 1) }`, destructure `var (total, uniq, top) = AggregateOrders(orders);`, and print `$"Total={total} Unique={uniq} Top={top}"`.
=== hint
Use `totals[item] = totals.GetValueOrDefault(item, 0) + qty;` inside `foreach (var (item, qty) in orders)`.
=== starter
using System.Collections.Generic;

(int TotalQty, int UniqueItems, string TopItem) AggregateOrders(List<(string Item, int Qty)> orders)
{
    // Aggregate quantities with Dictionary and HashSet, then return ValueTuple
    return (0, 0, "");
}

var orders = new List<(string Item, int Qty)>
{
    ("pen", 2),
    ("book", 5),
    ("pen", 4),
    ("tape", 1)
};
var (total, uniq, top) = AggregateOrders(orders);
Console.WriteLine($"Total={total} Unique={uniq} Top={top}");
=== solution
using System.Collections.Generic;

(int TotalQty, int UniqueItems, string TopItem) AggregateOrders(List<(string Item, int Qty)> orders)
{
    var totals = new Dictionary<string, int>();
    var unique = new HashSet<string>();
    int totalQty = 0;

    foreach (var (item, qty) in orders)
    {
        totalQty += qty;
        unique.Add(item);
        totals[item] = totals.GetValueOrDefault(item, 0) + qty;
    }

    string topItem = "";
    int best = -1;
    foreach (var (name, count) in totals)
    {
        if (count > best)
        {
            best = count;
            topItem = name;
        }
    }
    return (totalQty, unique.Count, topItem);
}

var orders = new List<(string Item, int Qty)>
{
    ("pen", 2),
    ("book", 5),
    ("pen", 4),
    ("tape", 1)
};
var (total, uniq, top) = AggregateOrders(orders);
Console.WriteLine($"Total={total} Unique={uniq} Top={top}");
=== tests
output | Prints aggregated basket totals | Total=12 Unique=3 Top=pen
expr | Stores expected total, uniq, and top | $var("total") === 12 && $var("uniq") === 3 && $var("top") === "pen"
code | Uses ValueTuple, Dictionary, and HashSet | /\(int\s+TotalQty[\s\S]*Dictionary<[\s\S]*HashSet</
