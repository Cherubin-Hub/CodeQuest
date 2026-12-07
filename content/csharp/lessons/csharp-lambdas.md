---
title: Lambdas and Higher-Order Functions
kind: theory_practice
xp: 10
---
=== theory
In C#, **lambda expressions** use `=>` to define inline functions:
- Single parameter: `x => x * 2`
- Multiple parameters: `(a, b) => a + b`
- Block body: `x => { var y = x + 1; return y * 2; }`
You can pass lambdas into methods typed with `Func<T, TResult>` (returns a value) or `Action<T>` (returns `void`).
=== task
1. Write a helper `List<int> ApplyAll(List<int> items, Func<int, int> transform)` that returns a new `List<int>` containing `transform(x)` for each `x` in `items`.
2. Write `int Combine(int a, int b, Func<int, int, int> op) => op(a, b);`.
3. Create `var nums = new List<int> { 1, 2, 3, 4 };` and call `var doubled = ApplyAll(nums, x => x * 2);`.
4. Compute `int total = Combine(10, 5, (a, b) => a + b);`.
5. Print `$"doubled={string.Join(",", doubled)} total={total}"`.
=== hint
Inside `ApplyAll`, create `var result = new List<int>();`, loop over `items`, call `result.Add(transform(x));`, and return `result`.
=== starter
using System;
using System.Collections.Generic;

// Define ApplyAll and Combine

var nums = new List<int> { 1, 2, 3, 4 };
// Call ApplyAll with x => x * 2 and Combine with (a, b) => a + b
=== solution
using System;
using System.Collections.Generic;

List<int> ApplyAll(List<int> items, Func<int, int> transform)
{
    var result = new List<int>();
    foreach (var x in items)
    {
        result.Add(transform(x));
    }
    return result;
}

int Combine(int a, int b, Func<int, int, int> op) => op(a, b);

var nums = new List<int> { 1, 2, 3, 4 };
var doubled = ApplyAll(nums, x => x * 2);
int total = Combine(10, 5, (a, b) => a + b);

Console.WriteLine($"doubled={string.Join(",", doubled)} total={total}");
=== tests
output | Prints transformed list and combined total | doubled=2,4,6,8 total=15
expr | Applies higher-order lambdas | $var("doubled").join(",") === "2,4,6,8" && $var("total") === 15
code | Uses Func delegates and lambda expressions | /\bFunc<[\s\S]*=>[\s\S]*\(a,\s*b\)\s*=>/
