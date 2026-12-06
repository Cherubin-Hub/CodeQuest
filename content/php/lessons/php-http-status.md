---
title: Status Codes & Response Headers
kind: theory_practice
xp: 10
---
=== theory
Always send headers and HTTP status codes **before** outputting body text:
- `http_response_code(404);`
- `header("Content-Type: application/json");`
- `header("X-Powered-By: CodeQuest-PHP");`
=== task
In `index.php`:
1. Add custom header `header("X-Api-Version: 1");` and `header("Content-Type: application/json");`.
2. Check `$path = $_SERVER["PATH_INFO"] ?? "/";`:
   - If `$path === "/health"`, respond `200` with `json_encode(["ok" => true])`.
   - Otherwise respond `http_response_code(404)` with `json_encode(["error" => "Not Found"])`.
=== hint
Notice `$_SERVER["PATH_INFO"]` strips any query string automatically!
=== starter
<?php
// Set headers and dispatch /health vs 404
=== solution
<?php
header("X-Api-Version: 1");
header("Content-Type: application/json");
$path = $_SERVER["PATH_INFO"] ?? "/";

if ($path === "/health") {
  http_response_code(200);
  echo json_encode(["ok" => true]);
} else {
  http_response_code(404);
  echo json_encode(["error" => "Not Found"]);
}
=== tests
expr | GET /health returns 200 ok:true and X-Api-Version header | (() => { const r = $req("GET", "/health"); return r.status === 200 && r.json().ok === true && r.headers["x-api-version"] === "1"; })()
expr | Unknown route returns 404 JSON error | (() => { const r = $req("GET", "/nope"); return r.status === 404 && r.json().error === "Not Found"; })()
