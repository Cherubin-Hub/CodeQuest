---
title: Typed Parameters, Variadics & Nullable Returns
kind: theory_practice
xp: 10
---
=== theory
Modern PHP 8 functions accept:
- Type hints (`string`, `int`, `array`, nullable `?string`)
- Variadic spread parameters (`int ...$nums`), which pack arguments into a standard array
=== task
1. Write `average(int ...$nums): float` returning `0.0` when empty or `array_sum($nums) / count($nums)`.
2. Write `findTag(array $tags, string $prefix): ?string` returning the first tag starting with `$prefix` (`str_starts_with`) or `null` if none matches.
3. Echo `average(10, 20, 30)` and `findTag(["web", "php-8", "sql"], "php-") ?? "none"`.
=== hint
Remember `...$nums` gives you a normal PHP array `$nums` inside the function!
=== starter
<?php
function average(int ...$nums): float {
  return 0.0;
}

function findTag(array $tags, string $prefix): ?string {
  return null;
}

echo average(10, 20, 30) . "\n";
echo (findTag(["web", "php-8", "sql"], "php-") ?? "none");
=== solution
<?php
function average(int ...$nums): float {
  if (count($nums) === 0) {
    return 0.0;
  }
  return array_sum($nums) / count($nums);
}

function findTag(array $tags, string $prefix): ?string {
  foreach ($tags as $tag) {
    if (str_starts_with($tag, $prefix)) {
      return $tag;
    }
  }
  return null;
}

echo average(10, 20, 30) . "\n";
echo (findTag(["web", "php-8", "sql"], "php-") ?? "none");
=== tests
output | Prints average 20 and matched tag php-8 | 20\nphp-8
expr | Handles empty variadic and missing tag null | $call("average") === 0 && $call("findTag", ["js", "css"], "php-") === null
