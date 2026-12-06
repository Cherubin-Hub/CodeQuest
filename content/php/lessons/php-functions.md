---
title: Functions & Default Parameters
kind: theory_practice
xp: 10
---
=== theory
Declare reusable functions with `function name($a, $b = default)` — parameters with defaults let callers omit optional arguments cleanly.
=== task
Write `formatPrice(float $amount, string $currency = "USD"): string` returning `sprintf("%s %.2f", $currency, $amount)`:
1. Call `formatPrice(19.5)` (`USD 19.50`).
2. Call `formatPrice(42, "EUR")` (`EUR 42.00`).
Print both on separate lines.
=== hint
`sprintf("%s %.2f", $currency, $amount)` formats numbers to 2 decimal places cleanly!
=== starter
<?php
// Define formatPrice and print both calls
=== solution
<?php
function formatPrice(float $amount, string $currency = "USD"): string {
  return sprintf("%s %.2f", $currency, $amount);
}

echo formatPrice(19.5) . "\n";
echo formatPrice(42, "EUR");
=== tests
output | Formats USD default and EUR override | USD 19.50\nEUR 42.00
expr | formatPrice returns formatted string | $call("formatPrice", 9.9, "GBP") === "GBP 9.90"
