---
title: LINQ: Where, Select, and OrderBy
kind: theory_practice
xp: 10
---
=== theory
**LINQ** (`System.Linq`) lets you compose readable data pipelines over any array, `List<T>`, or `HashSet<T>`:
- `.Where(pred)` keeps items matching a condition.
- `.Select(proj)` transforms each item.
- `.OrderBy(key)` / `.OrderByDescending(key)` sorts ascending or descending.
- `.ToList()` materializes the sequence into a `List<T>`.
=== task
Given `var scores = new List<int> { 55, 92, 74, 88, 61, 95 };`:
1. Use LINQ to keep scores `>= 70` (`.Where`), sort descending (`.OrderByDescending`), transform each to `$"S:{s}"` (`.Select`), and materialize with `.ToList()` into `var topLabels`.
2. Also compute `var passing = scores.Where(s => s >= 70).OrderBy(s => s).ToList();`.
3. Print `$"Top={string.Join(",", topLabels)} Pass={string.Join(",", passing)}"`.
=== hint
Chain `.Where(s => s >= 70).OrderByDescending(s => s).Select(s => $"S:{s}").ToList()`.
=== starter
using System.Collections.Generic;
using System.Linq;

var scores = new List<int> { 55, 92, 74, 88, 61, 95 };

// Build topLabels and passing with LINQ, then print
=== solution
using System.Collections.Generic;
using System.Linq;

var scores = new List<int> { 55, 92, 74, 88, 61, 95 };

var topLabels = scores
    .Where(s => s >= 70)
    .OrderByDescending(s => s)
    .Select(s => $"S:{s}")
    .ToList();

var passing = scores
    .Where(s => s >= 70)
    .OrderBy(s => s)
    .ToList();

Console.WriteLine($"Top={string.Join(",", topLabels)} Pass={string.Join(",", passing)}");
=== tests
output | Prints filtered and sorted LINQ results | Top=S:95,S:92,S:88,S:74 Pass=74,88,92,95
expr | Materializes expected lists | $var("passing").join(",") === "74,88,92,95" && $var("topLabels")[0] === "S:95"
code | Uses Where, OrderByDescending, OrderBy, Select, ToList | /\.Where\([\s\S]*\.OrderByDescending\([\s\S]*\.Select\([\s\S]*\.ToList\(/
