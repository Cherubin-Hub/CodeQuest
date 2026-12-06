---
title: Fix the Loose Comparison Bug
kind: theory_practice
xp: 15
---
=== theory
In older PHP code, loose `==` comparisons caused subtle security and lookup bugs (`0 == "admin"` or `strpos($haystack, "php") == false` when `"php"` starts at index `0`!).
In PHP 8, use strict `===` or `str_contains(...)` instead.
=== task
Inspect `canPublish` and `hasPhpPrefix` in `index.php`:
1. Fix `canPublish($role)`: change loose `==` to strict `===` (`$role === "admin"`).
2. Fix `hasPhpTag(string $tag)`: replace broken `strpos($tag, "php") == true` with `str_contains($tag, "php")` (so index `0` returns `true`!).
=== hint
Notice `strpos("php-8", "php")` returns `0`, which fails `== true` and `!= false` checks if typed loosely! `str_contains` always returns an exact bool.
=== starter
<?php
function canPublish($role): bool {
  return $role == "admin";
}

function hasPhpTag(string $tag): bool {
  return strpos($tag, "php") == true;
}

echo json_encode([
  "zeroAdmin" => canPublish(0),
  "realAdmin" => canPublish("admin"),
  "prefix" => hasPhpTag("php-8"),
]);
=== solution
<?php
function canPublish($role): bool {
  return $role === "admin";
}

function hasPhpTag(string $tag): bool {
  return str_contains($tag, "php");
}

echo json_encode([
  "zeroAdmin" => canPublish(0),
  "realAdmin" => canPublish("admin"),
  "prefix" => hasPhpTag("php-8"),
]);
=== tests
expr | Checks strict admin equality and index-0 substring match | (() => { const d = JSON.parse($out()); return d.zeroAdmin === false && d.realAdmin === true && d.prefix === true; })()
code | Uses strict === comparison | /=== "admin"|=== 'admin'/
