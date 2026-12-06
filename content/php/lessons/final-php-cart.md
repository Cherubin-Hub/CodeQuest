---
title: Challenge: Session Shopping Cart
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `session_start()`, JSON payloads, `http_response_code`, and associative arrays to build a **Session Shopping Cart**.
=== task
In `index.php` (`Content-Type: application/json`):
1. Call `session_start();` and initialize `$_SESSION["cart"] ??= [];`.
2. `POST /cart/add`: read JSON `{ "sku": ..., "qty": ... }`. Validate non-empty `sku` and `qty > 0` (else `400`). Increment `$_SESSION["cart"][$sku] = ($_SESSION["cart"][$sku] ?? 0) + intval($qty);` and return `200` `json_encode($_SESSION["cart"])`.
3. `GET /cart`: return `200` `json_encode($_SESSION["cart"])`.
4. `POST /cart/clear`: reset `$_SESSION["cart"] = [];` and return `json_encode(["cleared" => true])`.
=== hint
Notice `$_SESSION["cart"]` persists across consecutive `$req(...)` calls in the same browser/client session!
=== starter
<?php
header("Content-Type: application/json");
session_start();
$_SESSION["cart"] ??= [];

$method = $_SERVER["REQUEST_METHOD"] ?? "GET";
$path = $_SERVER["PATH_INFO"] ?? "/";

// Implement GET /cart, POST /cart/add, and POST /cart/clear
=== solution
<?php
header("Content-Type: application/json");
session_start();
$_SESSION["cart"] ??= [];

$method = $_SERVER["REQUEST_METHOD"] ?? "GET";
$path = $_SERVER["PATH_INFO"] ?? "/";

if ($method === "GET" && $path === "/cart") {
  echo json_encode($_SESSION["cart"]);
} elseif ($method === "POST" && $path === "/cart/add") {
  $body = json_decode(file_get_contents("php://input"), true) ?? $_POST;
  $sku = trim($body["sku"] ?? "");
  $qty = intval($body["qty"] ?? 0);
  if ($sku === "" || $qty <= 0) {
    http_response_code(400);
    echo json_encode(["error" => "Valid sku and qty required"]);
  } else {
    $_SESSION["cart"][$sku] = ($_SESSION["cart"][$sku] ?? 0) + $qty;
    echo json_encode($_SESSION["cart"]);
  }
} elseif ($method === "POST" && $path === "/cart/clear") {
  $_SESSION["cart"] = [];
  echo json_encode(["cleared" => true]);
} else {
  http_response_code(404);
  echo json_encode(["error" => "Not Found"]);
}
=== tests
expr | Cart accumulates quantities across POST requests and clears cleanly | (() => { $req("POST", "/cart/add", { sku: "MUG", qty: 2 }); $req("POST", "/cart/add", { sku: "MUG", qty: 1 }); const c = $req("GET", "/cart").json(); const bad = $req("POST", "/cart/add", { sku: "", qty: 0 }).status; const cl = $req("POST", "/cart/clear").json(); return c.MUG === 3 && bad === 400 && cl.cleared === true && Object.keys($req("GET", "/cart").json()).length === 0; })()
