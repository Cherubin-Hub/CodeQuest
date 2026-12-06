---
title: Null Coalescing & Ternary
kind: theory_practice
xp: 10
---
=== theory
PHP handles missing keys or `null` cleanly without undefined warnings using `??` and `??=`:
- `$host = $config['host'] ?? 'localhost';` returns `'localhost'` only if the key is missing or `null`
- `$opts['port'] ??= 8080;` assigns `8080` in-place when `'port'` is missing or `null`
=== task
Given `$input = ["user" => "sam", "role" => null]`:
1. Use `??` to set `$username = $input["user"] ?? "guest"` and `$role = $input["role"] ?? "member"`.
2. Use `??=` to ensure `$input["theme"] ??= "dark"`.
3. Echo `"$username:$role:{$input['theme']}"`.
=== hint
Notice `"{$input['theme']}"` interpolates array lookups inside double quotes cleanly!
=== starter
<?php
$input = ["user" => "sam", "role" => null];
// Set $username, $role, default theme with ??=, and echo output
=== solution
<?php
$input = ["user" => "sam", "role" => null];
$username = $input["user"] ?? "guest";
$role = $input["role"] ?? "member";
$input["theme"] ??= "dark";
echo "$username:$role:{$input['theme']}";
=== tests
output | Prints sam:member:dark | sam:member:dark
code | Uses ??= null coalescing assignment | /\?\?=/
expr | Mutated input includes theme = dark | $var("input").theme === "dark"
