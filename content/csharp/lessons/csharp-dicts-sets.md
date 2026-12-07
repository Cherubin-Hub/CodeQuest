---
title: Dictionary<K, V> and HashSet<T>
kind: theory_practice
xp: 10
---
=== theory
C# provides fast hash-based collections in `System.Collections.Generic`:
- `Dictionary<TKey, TValue>` stores key-value pairs:
  - `.Add(k, v)` or indexer `dict[k] = v`
  - `.ContainsKey(k)`, `.TryGetValue(k, out var val)`, `.GetValueOrDefault(k, 0)`
  - `.Keys` and `.Values`
- `HashSet<T>` keeps unique elements only:
  - `.Add(x)` returns `true` if inserted, `false` if already present
  - `.Contains(x)`, `.Remove(x)`, `.Count`
=== task
1. Create `var stock = new Dictionary<string, int> { ["desk"] = 4 };`.
2. Call `stock.Add("chair", 10);` and update `stock["desk"] = 6;`.
3. Look up `"chair"` using `stock.TryGetValue("chair", out var chairQty)` and `"lamp"` using `int lampQty = stock.GetValueOrDefault("lamp", 0);`.
4. Create `var tags = new HashSet<string> { "office", "wood" };` and call `bool addedDup = tags.Add("office");` and `tags.Add("sale");`.
5. Print `$"keys={stock.Count} chair={chairQty} lamp={lampQty} tags={tags.Count} dup={addedDup}"`.
=== hint
`stock.Count` is `2`, `tags.Count` is `3` (since `"office"` was already present), and `addedDup` is `False`.
=== starter
using System.Collections.Generic;

var stock = new Dictionary<string, int> { ["desk"] = 4 };
var tags = new HashSet<string> { "office", "wood" };

// Update stock, read TryGetValue and GetValueOrDefault, mutate HashSet, and print
=== solution
using System.Collections.Generic;

var stock = new Dictionary<string, int> { ["desk"] = 4 };
stock.Add("chair", 10);
stock["desk"] = 6;

stock.TryGetValue("chair", out var chairQty);
int lampQty = stock.GetValueOrDefault("lamp", 0);

var tags = new HashSet<string> { "office", "wood" };
bool addedDup = tags.Add("office");
tags.Add("sale");

Console.WriteLine($"keys={stock.Count} chair={chairQty} lamp={lampQty} tags={tags.Count} dup={addedDup}");
=== tests
output | Prints dictionary and hashset summary | keys=2 chair=10 lamp=0 tags=3 dup=False
expr | Updates dictionary and deduplicates HashSet | $var("stock")["desk"] === 6 && $var("chairQty") === 10 && $var("lampQty") === 0 && $var("tags").length === 3 && $var("addedDup") === false
code | Uses TryGetValue, GetValueOrDefault, and HashSet | /\.TryGetValue\([\s\S]*\.GetValueOrDefault\([\s\S]*HashSet</
