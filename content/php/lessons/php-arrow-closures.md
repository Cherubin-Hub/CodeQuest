---
title: Closures & Arrow Functions
kind: theory_practice
xp: 10
---
=== theory
PHP supports two anonymous function forms:
- **Closure (`function (...) use ($outer) { ... }`)**: multi-line body; explicitly imports outer variables with `use (...)`
- **Arrow function (`fn($x) => $x * $factor`)**: single expression; captures outer variables by value **automatically**!
=== task
1. Write `makeMultiplier(int $factor)` returning `fn(int $x): int => $x * $factor`.
2. Build `$triple = makeMultiplier(3);`.
3. Write a closure `$formatLine = function (string $label, int $val) use ($triple): string { return "$label => " . $triple($val); };`.
4. Echo `$formatLine("score", 7)` (`score => 21`).
=== hint
Notice `fn(int $x): int => $x * $factor` captures `$factor` automatically without `use ($factor)`.
=== starter
<?php
function makeMultiplier(int $factor) {
  // Return arrow function
}

$triple = makeMultiplier(3);
// Build closure $formatLine using $triple and print $formatLine("score", 7)
=== solution
<?php
function makeMultiplier(int $factor) {
  return fn(int $x): int => $x * $factor;
}

$triple = makeMultiplier(3);
$formatLine = function (string $label, int $val) use ($triple): string {
  return "$label => " . $triple($val);
};
echo $formatLine("score", 7);
=== tests
output | Prints score => 21 | score => 21
code | Uses arrow fn and closure with use() | /\bfn\s*\([\s\S]*\buse\s*\(/
expr | Multiplier factory scales dynamically | $evalPhp('$double = makeMultiplier(2); return $double(15);') === 30
