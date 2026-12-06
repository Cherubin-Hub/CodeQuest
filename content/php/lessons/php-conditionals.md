---
title: Conditionals & Strict Equality
kind: theory_practice
xp: 10
---
=== theory
PHP supports both loose (`==`) and **strict** (`===`, `!==`) comparisons. Always prefer `===` so `"42"` never silently equals `42` or `0 == ""` bugs. Multi-branch chains use `elseif` (one word in PHP).
=== task
Write a grading function `gradeScore(int $score): string` (or check `$score = 86`):
1. `>= 90` → `"A"`
2. `>= 80` → `"B"`
3. `>= 70` → `"C"`
4. otherwise → `"Keep practicing"`
Print `gradeScore(86)` on line 1 and `gradeScore(94)` on line 2.
=== hint
Use `if ($score >= 90) ... elseif ($score >= 80) ...` and strict logic cleanly.
=== starter
<?php
function gradeScore(int $score): string {
  // Return "A", "B", "C", or "Keep practicing"
  return "";
}

echo gradeScore(86) . "\n";
echo gradeScore(94);
=== solution
<?php
function gradeScore(int $score): string {
  if ($score >= 90) {
    return "A";
  } elseif ($score >= 80) {
    return "B";
  } elseif ($score >= 70) {
    return "C";
  } else {
    return "Keep practicing";
  }
}

echo gradeScore(86) . "\n";
echo gradeScore(94);
=== tests
output | Prints B then A | B\nA
expr | Handles boundary and fallback scores | $call("gradeScore", 90) === "A" && $call("gradeScore", 75) === "C" && $call("gradeScore", 60) === "Keep practicing"
