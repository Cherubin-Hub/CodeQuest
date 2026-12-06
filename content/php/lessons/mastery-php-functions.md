---
title: Challenge: Array Pipeline Builder
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine typed functions, variadics, closures, and `array_reduce` to create a clean higher-order **Pipeline**.
=== task
1. Implement `pipe($value, callable ...$steps)` iterating through `$steps` (`foreach`) and passing the accumulated result `$value = $step($value);` at each stage.
2. Call `pipe("  Hello PHP World  ", fn($s) => trim($s), fn($s) => strtolower($s), fn($s) => str_replace(" ", "-", $s))` into `$slug`.
3. Echo `$slug` (`hello-php-world`).
=== hint
Inside `pipe($value, ...$steps)`, a `foreach ($steps as $step)` updating `$value = $step($value);` keeps it clean and readable!
=== starter
<?php
function pipe($value, callable ...$steps) {
  // Apply each $step sequentially to $value
  return $value;
}

$slug = "";
echo $slug;
=== solution
<?php
function pipe($value, callable ...$steps) {
  foreach ($steps as $step) {
    $value = $step($value);
  }
  return $value;
}

$slug = pipe(
  "  Hello PHP World  ",
  fn($s) => trim($s),
  fn($s) => strtolower($s),
  fn($s) => str_replace(" ", "-", $s)
);
echo $slug;
=== tests
output | Prints kebab-case slug | hello-php-world
expr | Pipeline applies custom multi-step transforms | $evalPhp('return pipe(5, fn($n) => $n + 3, fn($n) => $n * 2);') === 16
