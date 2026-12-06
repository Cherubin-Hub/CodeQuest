---
title: POST Payloads & JSON Bodies
kind: theory_practice
xp: 10
---
=== theory
Read submitted form values from `$_POST` or raw JSON payloads using `file_get_contents("php://input")` + `json_decode(..., true)`:
```php
<?php
$body = json_decode(file_get_contents("php://input"), true) ?? $_POST;
```
=== task
In `index.php`, handle requests:
- When `$_SERVER["REQUEST_METHOD"] === "POST"`:
  1. Decode JSON body from `file_get_contents("php://input")` (`?? $_POST`).
  2. Set `http_response_code(201); header("Content-Type: application/json");`.
  3. Echo `json_encode(["created" => $data["title"] ?? "Untitled"])`.
- Otherwise (`GET`): echo `json_encode(["status" => "ready"])`.
=== hint
Use `file_get_contents("php://input")` with `json_decode($raw, true) ?? $_POST`.
=== starter
<?php
header("Content-Type: application/json");
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";

// Handle POST with 201 and GET ready response
=== solution
<?php
header("Content-Type: application/json");
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";

if ($method === "POST") {
  $data = json_decode(file_get_contents("php://input"), true) ?? $_POST;
  http_response_code(201);
  echo json_encode(["created" => $data["title"] ?? "Untitled"]);
} else {
  echo json_encode(["status" => "ready"]);
}
=== tests
expr | GET returns ready JSON | $req("GET", "/").json().status === "ready"
expr | POST returns 201 status and created title | (() => { const r = $req("POST", "/", { title: "Deploy PHP" }); return r.status === 201 && r.json().created === "Deploy PHP"; })()
