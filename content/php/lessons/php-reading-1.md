---
title: Reading a Multi-File Router App
kind: theory_practice
xp: 10
---
=== theory
When inspecting an unfamiliar PHP codebase, start at `index.php` and trace every `require_once`:
- `src/Products.php` holds catalog data and lookup logic
- `index.php` reads `$_SERVER['PATH_INFO']` and dispatches JSON responses
=== task
Read `src/Products.php` and `index.php`, then wire the missing `/products/count` route in `index.php` so `GET /products/count` returns `json_encode(["count" => ProductCatalog::count()])`.
=== hint
Notice `ProductCatalog::count()` is already implemented in `src/Products.php`!
=== starter
==> index.php <==
<?php
header("Content-Type: application/json");
require_once "src/Products.php";

$path = $_SERVER["PATH_INFO"] ?? "/";
if ($path === "/products") {
  echo json_encode(ProductCatalog::all());
} elseif ($path === "/products/count") {
  // Return count JSON
} else {
  http_response_code(404);
  echo json_encode(["error" => "Not Found"]);
}

==> src/Products.php <==
<?php
class ProductCatalog {
  public static function all(): array {
    return [
      ["id" => 1, "name" => "Desk Lamp"],
      ["id" => 2, "name" => "Webcam"],
    ];
  }

  public static function count(): int {
    return count(self::all());
  }
}
=== solution
==> index.php <==
<?php
header("Content-Type: application/json");
require_once "src/Products.php";

$path = $_SERVER["PATH_INFO"] ?? "/";
if ($path === "/products") {
  echo json_encode(ProductCatalog::all());
} elseif ($path === "/products/count") {
  echo json_encode(["count" => ProductCatalog::count()]);
} else {
  http_response_code(404);
  echo json_encode(["error" => "Not Found"]);
}

==> src/Products.php <==
<?php
class ProductCatalog {
  public static function all(): array {
    return [
      ["id" => 1, "name" => "Desk Lamp"],
      ["id" => 2, "name" => "Webcam"],
    ];
  }

  public static function count(): int {
    return count(self::all());
  }
}
=== tests
expr | GET /products returns 2 items | $req("GET", "/products").json().length === 2
expr | GET /products/count returns count: 2 | $req("GET", "/products/count").json().count === 2
