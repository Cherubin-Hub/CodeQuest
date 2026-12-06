---
title: Indexed Arrays & Spread
kind: theory_practice
xp: 10
---
=== theory
PHP arrays hold ordered elements cleanly with square brackets `[]`:
- `$items = ["PHP", "SQL"];`
- Append with `$items[] = "Vue";` (or `array_push($items, "Vue")`)
- Count items with `count($items)`
- Unpack with `[...$a, ...$b]` or `[$first, $second] = $items;`
=== task
1. Start with `$langs = ["PHP", "JS"]`.
2. Append `"Python"` using `$langs[] = "Python";`.
3. Build `$all = [...$langs, "Go"]`.
4. Echo `implode(", ", $all)` (`PHP, JS, Python, Go`).
=== hint
Use `$langs[] = "Python";` then `[...$langs, "Go"]`.
=== starter
<?php
$langs = ["PHP", "JS"];
// Append "Python", spread with "Go" into $all, and echo comma-separated list
=== solution
<?php
$langs = ["PHP", "JS"];
$langs[] = "Python";
$all = [...$langs, "Go"];
echo implode(", ", $all);
=== tests
output | Prints comma-separated languages | PHP, JS, Python, Go
expr | Array has expected count and items | $var("all").length === 4 && $var("all")[2] === "Python"
