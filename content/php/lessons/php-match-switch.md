---
title: Match Expressions & Switch
kind: theory_practice
xp: 10
---
=== theory
PHP 8 introduced `match ($val) { ... }` — an expression (it returns a value!) using strict `===` checks with **no fall-through bugs** and multiple comma-separated arms:
```php
<?php
$label = match ($status) {
  200, 201 => "Success",
  404 => "Missing",
  default => "Unknown",
};
```
=== task
Implement `statusLabel(int $code): string` using a `match` expression:
- `200`, `201` → `"OK"`
- `400`, `422` → `"Invalid Request"`
- `404` → `"Not Found"`
- `default` → `"Server Error"`
Print `statusLabel(201)` and `statusLabel(404)` on separate lines.
=== hint
Return directly from `return match ($code) { ... };` cleanly!
=== starter
<?php
function statusLabel(int $code): string {
  return "";
}

echo statusLabel(201) . "\n";
echo statusLabel(404);
=== solution
<?php
function statusLabel(int $code): string {
  return match ($code) {
    200, 201 => "OK",
    400, 422 => "Invalid Request",
    404 => "Not Found",
    default => "Server Error",
  };
}

echo statusLabel(201) . "\n";
echo statusLabel(404);
=== tests
output | Prints OK and Not Found | OK\nNot Found
code | Uses PHP 8 match expression | /\bmatch\s*\(/
expr | Maps all expected status groups | $call("statusLabel", 200) === "OK" && $call("statusLabel", 422) === "Invalid Request" && $call("statusLabel", 503) === "Server Error"
