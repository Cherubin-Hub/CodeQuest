---
title: Recap: Inventory Summary
kind: mastery
xp: 20
gems: 4
---
=== theory
Combine `List<Map>`, `Set`, and Dart 3 records to summarize warehouse inventory without duplicating logic.
=== task
Given `items` in `main()`:
1. Collect all unique `category` values into a `Set` `categories`.
2. Build `inStockTitles`: a `List<String>` of `title` values for items where `item['stock'] > 0` using a collection `for` + `if`.
3. Compute `totalValue`: sum of `price * stock` across all items.
4. Store a top-level record or print:
   - `'Categories: ${categories.length}'`
   - `'Active: ${inStockTitles.join(', ')}'`
   - `'Value: $totalValue'`
   And set top-level `var activeCount = inStockTitles.length;` and `var inventoryValue = totalValue;`.
=== hint
Use `[for (final item in items) if (item['stock'] > 0) item['title']]` and a `for-in` loop for `categories.add(...)` and `totalValue`.
=== starter
var activeCount = 0;
var inventoryValue = 0;

void main() {
  final items = [
    {'title': 'Keyboard', 'category': 'peripherals', 'price': 80, 'stock': 2},
    {'title': 'Monitor', 'category': 'displays', 'price': 300, 'stock': 0},
    {'title': 'Mouse', 'category': 'peripherals', 'price': 40, 'stock': 3},
  ];
  // Compute categories, inStockTitles, totalValue, update top-level vars, and print
}
=== solution
var activeCount = 0;
var inventoryValue = 0;

void main() {
  final items = [
    {'title': 'Keyboard', 'category': 'peripherals', 'price': 80, 'stock': 2},
    {'title': 'Monitor', 'category': 'displays', 'price': 300, 'stock': 0},
    {'title': 'Mouse', 'category': 'peripherals', 'price': 40, 'stock': 3},
  ];
  final categories = {'peripherals'};
  var totalValue = 0;
  for (final item in items) {
    categories.add(item['category']);
    totalValue += item['price'] * item['stock'];
  }
  final inStockTitles = [
    for (final item in items)
      if (item['stock'] > 0) item['title'],
  ];

  activeCount = inStockTitles.length;
  inventoryValue = totalValue;

  print('Categories: ${categories.length}');
  print('Active: ${inStockTitles.join(', ')}');
  print('Value: $totalValue');
}
=== tests
output | Prints category count, active titles, and total value | Categories: 2\nActive: Keyboard, Mouse\nValue: 280
expr | Top-level counts match filtered inventory | $var('activeCount') === 2 && $var('inventoryValue') === 280
