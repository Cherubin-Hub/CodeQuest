---
title: ValueTuples and Destructuring
kind: theory_practice
xp: 10
---
=== theory
**ValueTuples** let a method return multiple named values without creating a separate class:
```csharp
(int Min, int Max) GetBounds(int[] values)
{
    return (values.Min(), values.Max());
}

var bounds = GetBounds(new[] { 4, 1, 9 });
Console.WriteLine($"{bounds.Min}..{bounds.Max}");

var (min, max) = GetBounds(new[] { 4, 1, 9 });
```
You can access named fields (`.Min`, `.Max`) or destructure cleanly with `var (min, max) = ...` (and `_` to discard unwanted elements).
=== task
1. Write a method `(int Min, int Max, int Count) Summarize(int[] nums)` that computes the minimum, maximum, and count (`nums.Length`) using a loop or LINQ and returns `(min, max, nums.Length)`.
2. Call `var stats = Summarize(new[] { 12, 3, 25, 8 });`.
3. Destructure `var (lo, hi, _) = stats;` (discarding `Count`).
4. Print `$"Min={stats.Min} Max={stats.Max} Count={stats.Count} Destructured={lo}-{hi}"`.
=== hint
Declare `(int Min, int Max, int Count) Summarize(int[] nums)` and return `(min, max, nums.Length);`.
=== starter
// Write (int Min, int Max, int Count) Summarize(int[] nums)

// Call Summarize, destructure with discard _, and print the summary
=== solution
(int Min, int Max, int Count) Summarize(int[] nums)
{
    int min = nums[0];
    int max = nums[0];
    foreach (var n in nums)
    {
        if (n < min) min = n;
        if (n > max) max = n;
    }
    return (min, max, nums.Length);
}

var stats = Summarize(new[] { 12, 3, 25, 8 });
var (lo, hi, _) = stats;
Console.WriteLine($"Min={stats.Min} Max={stats.Max} Count={stats.Count} Destructured={lo}-{hi}");
=== tests
output | Prints named ValueTuple fields and destructured values | Min=3 Max=25 Count=4 Destructured=3-25
expr | Returns named ValueTuple from Summarize | $call("Summarize", [5, 1, 9]).Min === 1 && $call("Summarize", [5, 1, 9]).Max === 9 && $call("Summarize", [5, 1, 9]).Count === 3
code | Uses named ValueTuple return and destructuring | /\(int\s+Min\s*,\s*int\s+Max\s*,\s*int\s+Count\)[\s\S]*var\s*\(/
