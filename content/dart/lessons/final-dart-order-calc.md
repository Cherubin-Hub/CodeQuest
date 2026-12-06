---
title: Challenge: Order Calculator
kind: mastery
xp: 25
gems: 5
---
=== theory
Unite enhanced `enum`s, classes, `.fold`, and `switch` expressions to build an **Order Calculator** with tax tiers and promo codes.
=== task
1. Define `enum TaxTier { standard, reduced, exempt }`.
2. Define `class OrderItem`:
   - `final String title;`
   - `final int qty;`
   - `final double unitPrice;`
   - `OrderItem(this.title, this.qty, this.unitPrice);`
   - `double get subtotal => qty * unitPrice;`
3. Write `double calculateOrderTotal(List<OrderItem> items, TaxTier tier, {double discount = 0.0})`:
   - Sum `item.subtotal` with `.fold(0.0, (acc, item) => acc + item.subtotal)`.
   - Subtract `discount` (clamp minimum to `0.0`).
   - Apply tax rate via `switch (tier)`:
     - `TaxTier.standard => 1.1`
     - `TaxTier.reduced => 1.05`
     - `TaxTier.exempt => 1.0`
   - Return the final taxed amount.
4. In `main()`:
   - Compute `standardTotal = calculateOrderTotal([OrderItem('Host', 2, 20.0), OrderItem('SSL', 1, 10.0)], TaxTier.standard, discount: 10.0)` (`44.0`).
   - Compute `exemptTotal = calculateOrderTotal([OrderItem('Audit', 1, 50.0)], TaxTier.exempt)` (`50.0`).
   - Store both in top-level `var standardTotal = 0.0; var exemptTotal = 0.0;` and print `'Standard: ${standardTotal.toStringAsFixed(2)}, Exempt: ${exemptTotal.toStringAsFixed(2)}'`.
=== hint
Subtract `discount` before multiplying by the tax rate from `switch (tier)`.
=== starter
var standardTotal = 0.0;
var exemptTotal = 0.0;

enum TaxTier { standard, reduced, exempt }

// Implement OrderItem and calculateOrderTotal

void main() {
  standardTotal = calculateOrderTotal(
    [OrderItem('Host', 2, 20.0), OrderItem('SSL', 1, 10.0)],
    TaxTier.standard,
    discount: 10.0,
  );
  exemptTotal = calculateOrderTotal(
    [OrderItem('Audit', 1, 50.0)],
    TaxTier.exempt,
  );
  print('Standard: ${standardTotal.toStringAsFixed(2)}, Exempt: ${exemptTotal.toStringAsFixed(2)}');
}
=== solution
var standardTotal = 0.0;
var exemptTotal = 0.0;

enum TaxTier { standard, reduced, exempt }

class OrderItem {
  final String title;
  final int qty;
  final double unitPrice;

  OrderItem(this.title, this.qty, this.unitPrice);

  double get subtotal => qty * unitPrice;
}

double calculateOrderTotal(
  List<OrderItem> items,
  TaxTier tier, {
  double discount = 0.0,
}) {
  final raw = items.fold(0.0, (acc, item) => acc + item.subtotal);
  final net = raw - discount < 0 ? 0.0 : raw - discount;
  final multiplier = switch (tier) {
    TaxTier.standard => 1.1,
    TaxTier.reduced => 1.05,
    TaxTier.exempt => 1.0,
  };
  return net * multiplier;
}

void main() {
  standardTotal = calculateOrderTotal(
    [OrderItem('Host', 2, 20.0), OrderItem('SSL', 1, 10.0)],
    TaxTier.standard,
    discount: 10.0,
  );
  exemptTotal = calculateOrderTotal(
    [OrderItem('Audit', 1, 50.0)],
    TaxTier.exempt,
  );
  print('Standard: ${standardTotal.toStringAsFixed(2)}, Exempt: ${exemptTotal.toStringAsFixed(2)}');
}
=== tests
output | Prints calculated totals for standard and exempt tiers | Standard: 44.00, Exempt: 50.00
expr | Top-level totals match expected values | Math.abs($var('standardTotal') - 44.0) < 0.01 && Math.abs($var('exemptTotal') - 50.0) < 0.01
code | Uses switch expression on TaxTier | /\bswitch\s*\(\s*tier\s*\)/
