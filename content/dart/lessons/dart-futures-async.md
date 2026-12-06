---
title: Futures, async, and await
kind: theory_practice
xp: 15
---
=== theory
A `Future<T>` represents a value produced asynchronously. Mark functions with `async` and pause for results with `await`. Use `Future.wait([...])` to run multiple Futures concurrently:
```dart
Future<String> loadItem(String id) async {
  return await Future.delayed(Duration(milliseconds: 5), () => 'Item:$id');
}

Future<void> main() async {
  final results = await Future.wait([loadItem('A'), loadItem('B')]);
  print(results.join(', '));
}
```
=== task
1. Write `Future<int> fetchPrice(String sku) async` using `await Future.delayed(Duration(milliseconds: 5), () => ...)` returning `15` for `'mug'`, `45` for `'lamp'`, else `0`.
2. In `Future<void> main() async`:
   - Await `final prices = await Future.wait([fetchPrice('mug'), fetchPrice('lamp')]);`
   - Compute `total = prices.fold(0, (a, b) => a + b);`
   - Store `asyncTotal = total` in top-level `var asyncTotal = 0;` and print `'Total: $total'`.
=== hint
Use `Future.wait([fetchPrice('mug'), fetchPrice('lamp')])` with `await`.
=== starter
var asyncTotal = 0;

Future<int> fetchPrice(String sku) async {
  // Return async price via Future.delayed
  return 0;
}

Future<void> main() async {
  // Run fetchPrice concurrently with Future.wait, sum, and print Total
}
=== solution
var asyncTotal = 0;

Future<int> fetchPrice(String sku) async {
  return await Future.delayed(
    Duration(milliseconds: 5),
    () => sku == 'mug' ? 15 : sku == 'lamp' ? 45 : 0,
  );
}

Future<void> main() async {
  final prices = await Future.wait([fetchPrice('mug'), fetchPrice('lamp')]);
  final total = prices.fold(0, (a, b) => a + b);
  asyncTotal = total;
  print('Total: $total');
}
=== tests
output | Awaits concurrent futures and prints Total: 60 | Total: 60
expr | Top-level asyncTotal equals 60 | $var('asyncTotal') === 60
code | Uses async, await, and Future.wait | /\basync\b[\s\S]*\bawait\s+Future\.wait\b/
