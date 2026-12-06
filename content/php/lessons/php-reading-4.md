---
title: Extend an API With Input Validation
kind: theory_practice
xp: 15
---
=== theory
This starter API accepts `POST /reviews` without validating fields or clamping ratings (`1..5`). Add validation cleanly so bad requests fail early with `400` and valid submissions return `201`.
=== task
In `index.php` under `POST /reviews`:
1. Trim `author` and parse `rating = intval($body["rating"] ?? 0)`.
2. Return `400` JSON `["error" => "Invalid review"]` if `$author === ""` or `$rating < 1 || $rating > 5`.
3. Otherwise return `201` JSON `["accepted" => true, "author" => $author, "rating" => $rating]`.
=== hint
Return `http_response_code(400)` immediately when either check fails!
=== starter
<?php
header("Content-Type: application/json");
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";
$path = $_SERVER["PATH_INFO"] ?? "/";

if ($method === "POST" && $path === "/reviews") {
  $body = json_decode(file_get_contents("php://input"), true) ?? $_POST;
  // Validate author & rating 1..5
  http_response_code(201);
  echo json_encode(["accepted" => true, "author" => $body["author"] ?? "", "rating" => $body["rating"] ?? 0]);
} else {
  echo json_encode(["status" => "ok"]);
}
=== solution
<?php
header("Content-Type: application/json");
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";
$path = $_SERVER["PATH_INFO"] ?? "/";

if ($method === "POST" && $path === "/reviews") {
  $body = json_decode(file_get_contents("php://input"), true) ?? $_POST;
  $author = trim($body["author"] ?? "");
  $rating = intval($body["rating"] ?? 0);
  if ($author === "" || $rating < 1 || $rating > 5) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid review"]);
  } else {
    http_response_code(201);
    echo json_encode(["accepted" => true, "author" => $author, "rating" => $rating]);
  }
} else {
  echo json_encode(["status" => "ok"]);
}
=== tests
expr | Rejects empty author or out-of-range rating with 400 | $req("POST", "/reviews", { author: "", rating: 5 }).status === 400 && $req("POST", "/reviews", { author: "Sam", rating: 7 }).status === 400
expr | Accepts valid review with 201 JSON | (() => { const r = $req("POST", "/reviews", { author: "Ada", rating: 5 }); return r.status === 201 && r.json().accepted === true && r.json().author === "Ada"; })()
