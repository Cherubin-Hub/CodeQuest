---
title: Array Map, Filter & Reduce
kind: theory_practice
xp: 10
---
=== theory
Transform collections without boilerplate loops:
- `array_map($fn, $arr)` transforms every item
- `array_filter($arr, $fn)` keeps items matching a predicate (wrap with `array_values(...)` to re-index!)
- `array_reduce($arr, $fn, $initial)` folds items into one value (`array_sum` sums numbers)
=== task
Given `$prices = [10, 25, 8, 40]`:
1. Filter prices `>= 20` into `$premium` using `array_values(array_filter(...))`.
2. Double every price in `$premium` using `array_map(fn($p) => $p * 2, $premium)` into `$doubled`.
3. Compute `$total = array_sum($doubled)` and echo `"Total: $total"`.
=== hint
Notice `array_values(array_filter(...))` re-indexes filtered keys (`0, 1, ...`) cleanly!
=== starter
<?php
$prices = [10, 25, 8, 40];
// Filter >= 20, double them, and echo Total
=== solution
<?php
$prices = [10, 25, 8, 40];
$premium = array_values(array_filter($prices, fn($p) => $p >= 20));
$doubled = array_map(fn($p) => $p * 2, $premium);
$total = array_sum($doubled);
echo "Total: $total";
=== tests
output | Prints Total: 130 | Total: 130
expr | Verified intermediate and final arrays | JSON.stringify($var("premium")) === "[25,40]" && JSON.stringify($var("doubled")) === "[50,80]" && $var("total") === 130
