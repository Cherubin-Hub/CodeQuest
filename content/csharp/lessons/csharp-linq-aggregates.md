---
title: LINQ: Aggregation, FirstOrDefault, and GroupBy
kind: theory_practice
xp: 10
---
=== theory
LINQ includes powerful aggregation and lookup operators:
- `.FirstOrDefault(pred)` returns the first matching element or `null`/`default` if none match.
- `.Any(pred)` and `.All(pred)` check predicates across elements.
- `.Count(pred)`, `.Sum(selector)`, and `.Aggregate(seed, (acc, x) => ...)` reduce sequences.
- `.GroupBy(keySelector)` groups items into buckets with `.Key` and sequence methods like `.Count()` / `.Sum()`.
=== task
Given `var nums = new List<int> { 3, 6, 9, 12 };` and `var words = new List<string> { "ant", "apple", "bat", "ball", "cat" };`:
1. Compute `bool anyOver10 = nums.Any(n => n > 10);` and `bool allPos = nums.All(n => n > 0);`.
2. Compute `int sum = nums.Sum();`, `int product = nums.Aggregate(1, (acc, n) => acc * n);`, and `string? firstB = words.FirstOrDefault(w => w.StartsWith("b"));`.
3. Group `words` by `w => w[0]` using `.GroupBy(w => w[0])`, projecting each group to `$"{g.Key}:{g.Count()}"`, and `.ToList()` into `var groups`.
4. Print `$"any={anyOver10} all={allPos} sum={sum} prod={product} firstB={firstB} groups={string.Join(",", groups)}"`.
=== hint
Notice `nums.Aggregate(1, (acc, n) => acc * n)` multiplies `1 * 3 * 6 * 9 * 12 = 1944`.
=== starter
using System.Collections.Generic;
using System.Linq;

var nums = new List<int> { 3, 6, 9, 12 };
var words = new List<string> { "ant", "apple", "bat", "ball", "cat" };

// Compute anyOver10, allPos, sum, product, firstB, groups, and print
=== solution
using System.Collections.Generic;
using System.Linq;

var nums = new List<int> { 3, 6, 9, 12 };
var words = new List<string> { "ant", "apple", "bat", "ball", "cat" };

bool anyOver10 = nums.Any(n => n > 10);
bool allPos = nums.All(n => n > 0);
int sum = nums.Sum();
int product = nums.Aggregate(1, (acc, n) => acc * n);
string? firstB = words.FirstOrDefault(w => w.StartsWith("b"));
var groups = words.GroupBy(w => w[0]).Select(g => $"{g.Key}:{g.Count()}").ToList();

Console.WriteLine($"any={anyOver10} all={allPos} sum={sum} prod={product} firstB={firstB} groups={string.Join(",", groups)}");
=== tests
output | Prints LINQ aggregations and GroupBy summary | any=True all=True sum=30 prod=1944 firstB=bat groups=a:2,b:2,c:1
expr | Computes expected LINQ values | $var("sum") === 30 && $var("product") === 1944 && $var("firstB") === "bat"
code | Uses Any, All, Sum, Aggregate, FirstOrDefault, GroupBy | /\.Any\([\s\S]*\.All\([\s\S]*\.Aggregate\([\s\S]*\.FirstOrDefault\([\s\S]*\.GroupBy\(/
