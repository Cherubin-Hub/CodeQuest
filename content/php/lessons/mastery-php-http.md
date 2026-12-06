---
title: Challenge: Book Catalog HTTP Endpoint
kind: mastery
xp: 25
gems: 5
---
=== theory
Build a filterable JSON HTTP endpoint using `$_SERVER`, `$_GET`, status codes, and `array_filter`.
=== task
In `index.php` (always returning `Content-Type: application/json`):
1. `GET /books`:
   - If `?author=` is provided, filter `$books` case-insensitively (`strtolower($b["author"]) === strtolower($author)`), re-indexed with `array_values`.
   - Return `200` JSON array of matching books.
2. `POST /books`:
   - Read JSON body `{ "title": ..., "author": ... }`.
   - If empty `title`, return `400` `json_encode(["error" => "Title required"])`.
   - Otherwise return `201` `json_encode(["id" => 3, "title" => $title, "author" => $body["author"] ?? "Unknown"])`.
3. Anything else (including `GET /`) returns `404`.
=== hint
Check `$path = $_SERVER["PATH_INFO"] ?? "/";` and branch on `"$method $path"`.
=== starter
<?php
header("Content-Type: application/json");
$books = [
  ["id" => 1, "title" => "Clean PHP", "author" => "Ada"],
  ["id" => 2, "title" => "Modern Web", "author" => "Lin"],
];
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";
$path = $_SERVER["PATH_INFO"] ?? "/";

// Handle GET /books (with optional ?author=) and POST /books
=== solution
<?php
header("Content-Type: application/json");
$books = [
  ["id" => 1, "title" => "Clean PHP", "author" => "Ada"],
  ["id" => 2, "title" => "Modern Web", "author" => "Lin"],
];
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";
$path = $_SERVER["PATH_INFO"] ?? "/";

if ($method === "GET" && $path === "/books") {
  $author = trim($_GET["author"] ?? "");
  $res = $author === ""
    ? $books
    : array_values(array_filter($books, fn($b) => strtolower($b["author"]) === strtolower($author)));
  echo json_encode($res);
} elseif ($method === "POST" && $path === "/books") {
  $body = json_decode(file_get_contents("php://input"), true) ?? $_POST;
  $title = trim($body["title"] ?? "");
  if ($title === "") {
    http_response_code(400);
    echo json_encode(["error" => "Title required"]);
  } else {
    http_response_code(201);
    echo json_encode(["id" => 3, "title" => $title, "author" => $body["author"] ?? "Unknown"]);
  }
} else {
  http_response_code(404);
  echo json_encode(["error" => "Not Found"]);
}
=== tests
expr | GET /books returns all 2 books | $req("GET", "/books").json().length === 2
expr | GET /books?author=ada filters case-insensitively | (() => { const r = $req("GET", "/books?author=ada").json(); return r.length === 1 && r[0].title === "Clean PHP"; })()
expr | POST /books validates title (400) and creates (201) | $req("POST", "/books", { title: "" }).status === 400 && (() => { const r = $req("POST", "/books", { title: "PHP Patterns", author: "Sam" }); return r.status === 201 && r.json().id === 3; })()
expr | Other paths return 404 | $req("GET", "/unknown").status === 404
