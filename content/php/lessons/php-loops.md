---
title: Loops & Control
kind: theory_practice
xp: 10
---
=== theory
PHP provides standard `for`, `while`, `do ... while`, and `foreach` loops with `break` and `continue`:
- `for ($i = 1; $i <= 5; $i++)`
- `foreach ($items as $item)` or `foreach ($map as $key => $val)`
=== task
1. Use a `for` loop from `1` to `10`, summing only even numbers (skip odd numbers with `continue`) into `$evenSum` (`30`).
2. Iterate `$langs = ["PHP", "SQL", "HTML"]` with `foreach` and echo each on its own line (`PHP`, `SQL`, `HTML`), then echo `Even Sum: 30`.
=== hint
Check `$i % 2 !== 0` with `continue;` inside your `for` loop, then add `$i` to `$evenSum`.
=== starter
<?php
$evenSum = 0;
// Sum even numbers 1..10

$langs = ["PHP", "SQL", "HTML"];
// Echo each language and Even Sum
=== solution
<?php
$evenSum = 0;
for ($i = 1; $i <= 10; $i++) {
  if ($i % 2 !== 0) {
    continue;
  }
  $evenSum += $i;
}

$langs = ["PHP", "SQL", "HTML"];
foreach ($langs as $lang) {
  echo "$lang\n";
}
echo "Even Sum: $evenSum";
=== tests
output | Prints languages and even sum | PHP\nSQL\nHTML\nEven Sum: 30
expr | $evenSum equals 30 | $var("evenSum") === 30
