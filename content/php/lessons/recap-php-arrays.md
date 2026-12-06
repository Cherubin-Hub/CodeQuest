---
title: Recap: Catalog Report Pipeline
kind: mastery
xp: 20
gems: 4
---
=== theory
Combine associative arrays, `array_filter`, `array_map`, `array_reduce`, and `json_encode` to summarize product inventory.
=== task
Given `$catalog`:
1. Keep only items with `"stock" > 0` in `$inStock = array_values(array_filter(...))`.
2. Extract `"title"` strings into `$titles = array_map(...)`.
3. Compute `$value = array_reduce($inStock, fn($sum, $item) => $sum + ($item["price"] * $item["stock"]), 0)`.
4. Echo `json_encode(["titles" => $titles, "value" => $value])`.
=== hint
Remember `$sum` is the first argument passed to your `array_reduce` callback!
=== starter
<?php
$catalog = [
  ["title" => "Keyboard", "price" => 80, "stock" => 2],
  ["title" => "Monitor", "price" => 300, "stock" => 0],
  ["title" => "Mouse", "price" => 40, "stock" => 3],
];
// Compute $inStock, $titles, $value and echo JSON
=== solution
<?php
$catalog = [
  ["title" => "Keyboard", "price" => 80, "stock" => 2],
  ["title" => "Monitor", "price" => 300, "stock" => 0],
  ["title" => "Mouse", "price" => 40, "stock" => 3],
];
$inStock = array_values(array_filter($catalog, fn($p) => $p["stock"] > 0));
$titles = array_map(fn($p) => $p["title"], $inStock);
$value = array_reduce($inStock, fn($sum, $p) => $sum + ($p["price"] * $p["stock"]), 0);
echo json_encode(["titles" => $titles, "value" => $value]);
=== tests
expr | Prints JSON report with active titles and total stock value 280 | (() => { const d = JSON.parse($out()); return JSON.stringify(d.titles) === '["Keyboard","Mouse"]' && d.value === 280; })()
expr | Filters out zero-stock Monitor | $var("inStock").length === 2
