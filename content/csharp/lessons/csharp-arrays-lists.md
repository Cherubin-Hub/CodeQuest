---
title: Arrays and List<T>
kind: theory_practice
xp: 10
---
=== theory
Use fixed-length **arrays** when size is known up front, and `List<T>` when elements grow or shrink dynamically:
```csharp
using System.Collections.Generic;

int[] fixedNums = new[] { 10, 20, 30 };
Console.WriteLine(fixedNums.Length); // 3

var queue = new List<string> { "Alpha", "Beta" };
queue.Add("Gamma");
queue.Remove("Beta");
queue.RemoveAt(0);
```
- Arrays expose `.Length`; `List<T>` exposes `.Count`, `.Add(...)`, `.Remove(...)`, `.RemoveAt(...)`, and `.Contains(...)`.
=== task
1. Create `int[] scores = new[] { 80, 90, 100 };` and store `int arrayLen = scores.Length;`.
2. Create `var items = new List<string> { "Read", "Parse", "Save", "Clean" };`.
3. Add `"Verify"` with `.Add`, remove `"Parse"` with `.Remove`, and remove index `0` (`"Read"`) with `.RemoveAt(0)`.
4. Check `bool hasSave = items.Contains("Save");`.
5. Print `$"arr={arrayLen} count={items.Count} hasSave={hasSave} items={string.Join(",", items)}"`.
=== hint
After adding `"Verify"` and removing `"Parse"` and index `0`, `items` contains `["Save", "Clean", "Verify"]`.
=== starter
using System.Collections.Generic;

int[] scores = new[] { 80, 90, 100 };
var items = new List<string> { "Read", "Parse", "Save", "Clean" };

// Compute arrayLen, mutate items with Add/Remove/RemoveAt, check Contains, and print
=== solution
using System.Collections.Generic;

int[] scores = new[] { 80, 90, 100 };
int arrayLen = scores.Length;

var items = new List<string> { "Read", "Parse", "Save", "Clean" };
items.Add("Verify");
items.Remove("Parse");
items.RemoveAt(0);

bool hasSave = items.Contains("Save");
Console.WriteLine($"arr={arrayLen} count={items.Count} hasSave={hasSave} items={string.Join(",", items)}");
=== tests
output | Prints array length and mutated List<T> | arr=3 count=3 hasSave=True items=Save,Clean,Verify
expr | Mutates List<T> accurately | $var("arrayLen") === 3 && $var("hasSave") === true && $var("items").length === 3 && $var("items")[2] === "Verify"
code | Uses new[] array and List<T> methods | /new\[\]\s*\{[\s\S]*\.Add\([\s\S]*\.Remove\([\s\S]*\.RemoveAt\(/
