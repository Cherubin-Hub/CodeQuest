---
title: Closures and Iterable Pipelines
kind: theory_practice
xp: 15
---
=== theory
Functions in Dart are first-class values—you can store closures in variables, return them from functions, and pass them to `.where()`, `.map()`, `.fold()`, `.any()`, and `.every()`:
```dart
final nums = [1, 2, 3, 4];
final evens = nums.where((n) => n.isEven).toList();
final doubled = evens.map((n) => n * 2).toList();
final sum = doubled.fold(0, (acc, n) => acc + n);
```
=== task
Given `scores = [45, 82, 90, 67, 95]`:
1. Filter `passing = scores.where((s) => s >= 70).toList()`.
2. Map `labels = passing.map((s) => 'P$s').toList()`.
3. Compute `total = passing.fold(0, (acc, s) => acc + s)`.
4. Check `hasPerfect = scores.any((s) => s == 100)`.
5. Print:
   - `'Passing: ${labels.join(', ')}'`
   - `'Total: $total'`
   - `'Perfect: $hasPerfect'`
=== hint
Use `.where((s) => s >= 70).toList()`, `.map((s) => 'P$s').toList()`, `.fold(0, (acc, s) => acc + s)`, and `.any((s) => s == 100)`.
=== starter
void main() {
  final scores = [45, 82, 90, 67, 95];
  // Compute passing, labels, total, hasPerfect and print them
}
=== solution
void main() {
  final scores = [45, 82, 90, 67, 95];
  final passing = scores.where((s) => s >= 70).toList();
  final labels = passing.map((s) => 'P$s').toList();
  final total = passing.fold(0, (acc, s) => acc + s);
  final hasPerfect = scores.any((s) => s == 100);

  print('Passing: ${labels.join(', ')}');
  print('Total: $total');
  print('Perfect: $hasPerfect');
}
=== tests
output | Prints filtered labels, folded total, and any check | Passing: P82, P90, P95\nTotal: 267\nPerfect: false
code | Uses where, map, fold, and any | /\.where\([\s\S]*\.map\([\s\S]*\.fold\([\s\S]*\.any\(/
