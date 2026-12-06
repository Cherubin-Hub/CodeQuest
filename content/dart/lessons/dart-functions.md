---
title: Functions, Arrow Syntax, and Optional Positional Params
kind: theory_practice
xp: 10
---
=== theory
Dart functions declare return types and parameter types. Single-expression functions use arrow syntax `=>`:
```dart
int square(int n) => n * n;
```
Wrap optional positional parameters in `[...]` with default values:
```dart
String padTag(String tag, [String prefix = '#']) => '$prefix$tag';
```
=== task
1. Write a one-line arrow function `double applyTax(double amount, [double rate = 0.1]) => ...` returning `amount * (1 + rate)` rounded or formatted when printed.
2. Write `String formatBadge(String label, [int level = 1]) => '[$level] ${label.toUpperCase()}';`.
3. In `main()`, print:
   - `applyTax(100.0).toStringAsFixed(2)`
   - `applyTax(100.0, 0.2).toStringAsFixed(2)`
   - `formatBadge('dart')`
   - `formatBadge('pro', 3)`
=== hint
Use `double applyTax(double amount, [double rate = 0.1]) => amount * (1 + rate);`.
=== starter
// Define applyTax and formatBadge using arrow syntax and optional positional params

void main() {
  print(applyTax(100.0).toStringAsFixed(2));
  print(applyTax(100.0, 0.2).toStringAsFixed(2));
  print(formatBadge('dart'));
  print(formatBadge('pro', 3));
}
=== solution
double applyTax(double amount, [double rate = 0.1]) => amount * (1 + rate);

String formatBadge(String label, [int level = 1]) => '[$level] ${label.toUpperCase()}';

void main() {
  print(applyTax(100.0).toStringAsFixed(2));
  print(applyTax(100.0, 0.2).toStringAsFixed(2));
  print(formatBadge('dart'));
  print(formatBadge('pro', 3));
}
=== tests
output | Prints tax calculations and formatted badges | 110.00\n120.00\n[1] DART\n[3] PRO
code | Uses arrow syntax => and optional positional [...] | /=>[\s\S]*\[[^\]]*=/
