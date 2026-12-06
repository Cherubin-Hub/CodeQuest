---
title: $_SERVER & $_GET Query Strings
kind: theory_practice
xp: 10
---
=== theory
PHP populates global associative arrays (**superglobals**) automatically for every HTTP request:
- `$_SERVER['REQUEST_METHOD']` (`"GET"`, `"POST"`, ...)
- `$_SERVER['PATH_INFO']` (or `parse_url` / path before `?`)
- `$_GET['name']` holds URL query parameters like `/hello?name=Ada`
=== task
In `index.php`:
1. Read `$method = $_SERVER["REQUEST_METHOD"] ?? "GET";`.
2. Read `$name = trim($_GET["name"] ?? "Guest");` (defaulting to `"Guest"` if empty).
3. Echo `"$method: Hello, $name!"`.
=== hint
Use `$_GET["name"] ?? "Guest"` safely so a plain `GET /` prints `GET: Hello, Guest!`.
=== starter
<?php
// Read $_SERVER['REQUEST_METHOD'] and $_GET['name'] and echo greeting
=== solution
<?php
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";
$rawName = trim($_GET["name"] ?? "");
$name = $rawName !== "" ? $rawName : "Guest";
echo "$method: Hello, $name!";
=== tests
output | Default boot greets Guest | GET: Hello, Guest!
expr | Query string ?name=Ada greets Ada | $req("GET", "/?name=Ada").body === "GET: Hello, Ada!"
expr | Handles empty name parameter gracefully | $req("GET", "/?name=").body === "GET: Hello, Guest!"
