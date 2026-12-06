---
title: Building a Mini Router
kind: theory_practice
xp: 15
---
=== theory
A lightweight **front controller** matches `REQUEST_METHOD` + `PATH_INFO` against a route table (`match` or `preg_match`) and returns clean JSON or `404`!
=== task
Build a clean front controller across routes in `index.php`:
1. `GET /` → `200` `json_encode(["service" => "Notes API"])`
2. `GET /notes` → `200` `json_encode([["id" => 1, "text" => "Learn PHP"], ["id" => 2, "text" => "Ship API"]])`
3. Any other route → `404` `json_encode(["error" => "Route not found"])`
Always send `header("Content-Type: application/json");`.
=== hint
Combine `match ("$method $path")` for ultra-clean dispatch!
=== starter
<?php
header("Content-Type: application/json");
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";
$path = $_SERVER["PATH_INFO"] ?? "/";

// Route GET / and GET /notes cleanly
=== solution
<?php
header("Content-Type: application/json");
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";
$path = $_SERVER["PATH_INFO"] ?? "/";

match ("$method $path") {
  "GET /" => print json_encode(["service" => "Notes API"]),
  "GET /notes" => print json_encode([["id" => 1, "text" => "Learn PHP"], ["id" => 2, "text" => "Ship API"]]),
  default => (function () {
    http_response_code(404);
    echo json_encode(["error" => "Route not found"]);
  })(),
};
=== tests
expr | GET / returns service name | $req("GET", "/").json().service === "Notes API"
expr | GET /notes returns 2 note items | $req("GET", "/notes").json().length === 2
expr | Unknown method or path returns 404 | $req("POST", "/notes").status === 404 && $req("GET", "/other").status === 404
