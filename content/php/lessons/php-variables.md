---
title: Variables & Interpolation
kind: theory_practice
xp: 10
---
=== theory
Every PHP variable begins with `$`:
- `$framework = "Laravel";`
- Join strings with the dot `.` operator (`$a . $b`)
- Double-quoted strings expand variables automatically (`"Using $framework"`) while single-quoted strings treat text literally (`'Using $framework'`)
=== task
Declare `$name = "Ada"`, `$xp = 120`, and `$badge = "Pro"`:
1. Print `<name> earned <xp> XP` using double-quote interpolation.
2. Print `Rank: Pro` on the second line using `.` string concatenation.
=== hint
Remember `"$name earned $xp XP\n"` expands variables automatically, while `"Rank: " . $badge` concatenates with `.`.
=== starter
<?php
$name = "Ada";
// Declare $xp and $badge and print both lines
=== solution
<?php
$name = "Ada";
$xp = 120;
$badge = "Pro";
echo "$name earned $xp XP\n";
echo "Rank: " . $badge;
=== tests
output | Prints XP and rank lines | Ada earned 120 XP\nRank: Pro
expr | Stores expected variables | $var("name") === "Ada" && $var("xp") === 120 && $var("badge") === "Pro"
