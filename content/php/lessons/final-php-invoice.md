---
title: Challenge: Invoice Calculator
kind: mastery
xp: 25
gems: 5
---
=== theory
Unite PHP 8 classes, promoted properties, enums, and array reductions to build an **Invoice Calculator**.
=== task
1. Define `enum TaxRate { case Standard; case Zero; }`.
2. Define `class LineItem` with promoted `public string $title`, `public int $qty`, and `public float $unitPrice`, plus `subtotal(): float` returning `$this->qty * $this->unitPrice`.
3. Implement `invoiceTotal(array $items, TaxRate $tax): float`:
   - Sum line-item subtotals using `array_reduce`.
   - Apply tax multiplier via `match ($tax)` (`TaxRate::Standard => 1.1`, `TaxRate::Zero => 1.0`).
   - Return `round($sum * $mult, 2)`.
4. Compute `$total = invoiceTotal([new LineItem("Hosting", 2, 15.0), new LineItem("Domain", 1, 10.0)], TaxRate::Standard);` (`44`) and echo `"Total: $total"`.
=== hint
`invoiceTotal` computes `(2 * 15 + 1 * 10) * 1.1 = 44`.
=== starter
<?php
enum TaxRate {
  case Standard;
  case Zero;
}

// Implement LineItem and invoiceTotal(array $items, TaxRate $tax): float
=== solution
<?php
enum TaxRate {
  case Standard;
  case Zero;
}

class LineItem {
  public function __construct(
    public string $title,
    public int $qty,
    public float $unitPrice,
  ) {}

  public function subtotal(): float {
    return $this->qty * $this->unitPrice;
  }
}

function invoiceTotal(array $items, TaxRate $tax): float {
  $sub = array_reduce($items, fn($acc, $item) => $acc + $item->subtotal(), 0.0);
  $mult = match ($tax) {
    TaxRate::Standard => 1.1,
    TaxRate::Zero => 1.0,
  };
  return round($sub * $mult, 2);
}

$total = invoiceTotal([new LineItem("Hosting", 2, 15.0), new LineItem("Domain", 1, 10.0)], TaxRate::Standard);
echo "Total: $total";
=== tests
output | Prints Total: 44 | Total: 44
expr | TaxRate::Zero skips tax markup | $evalPhp('return invoiceTotal([new LineItem("Audit", 1, 50.0)], TaxRate::Zero);') === 50
