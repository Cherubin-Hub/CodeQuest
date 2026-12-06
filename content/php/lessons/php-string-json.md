---
title: String Helpers & JSON
kind: theory_practice
xp: 10
---
=== theory
PHP includes rich string and JSON serialization utilities out of the box:
- `trim($s)`, `strtolower($s)`, `str_contains($s, "php")`, `explode(",", $csv)`
- `json_encode($data)` turns arrays/objects into JSON text
- `json_decode($raw, true)` parses JSON text back into associative arrays
=== task
1. Parse `$raw = "  Ada, Lin, Sam  "` using `trim`, `explode(",", ...)`, and `array_map(fn($s) => trim($s), ...)` into `$names`.
2. Build `$payload = ["count" => count($names), "users" => $names]`.
3. Echo `json_encode($payload)`.
=== hint
Remember `array_map(fn($n) => trim($n), explode(",", trim($raw)))` cleans spaces around every comma!
=== starter
<?php
$raw = "  Ada, Lin, Sam  ";
// Clean names into $names, create $payload, and echo json_encode($payload)
=== solution
<?php
$raw = "  Ada, Lin, Sam  ";
$names = array_map(fn($n) => trim($n), explode(",", trim($raw)));
$payload = ["count" => count($names), "users" => $names];
echo json_encode($payload);
=== tests
expr | Decoded JSON output matches expected count and users | (() => { const d = JSON.parse($out()); return d.count === 3 && JSON.stringify(d.users) === '["Ada","Lin","Sam"]'; })()
code | Uses json_encode | /json_encode\s*\(/
