---
title: Loops: for, for-in, and while
kind: theory_practice
xp: 10
---
=== theory
Dart supports standard `for`, `for-in`, `while`, and `do ... while` loops, along with `break` and `continue`:
```dart
for (var i = 1; i <= 3; i++) {
  print(i);
}

for (final tag in ['dart', 'fast']) {
  print(tag);
}
```
=== task
Inside `main()`:
1. Use a `for` loop from `1` to `5` (inclusive), skipping `3` with `continue`, to sum the remaining numbers (`1 + 2 + 4 + 5 = 12`) into `sum`.
2. Use a `for-in` loop over `['alpha', 'beta']` to print each item uppercased (`ALPHA`, `BETA`).
3. Print `'Sum: $sum'` on the final line.
=== hint
In the `for` loop: `if (i == 3) continue; sum += i;`.
=== starter
void main() {
  var sum = 0;
  // 1. for loop 1..5 skipping 3
  // 2. for-in loop over ['alpha', 'beta'] printing uppercase
  print('Sum: $sum');
}
=== solution
void main() {
  var sum = 0;
  for (var i = 1; i <= 5; i++) {
    if (i == 3) continue;
    sum += i;
  }
  for (final item in ['alpha', 'beta']) {
    print(item.toUpperCase());
  }
  print('Sum: $sum');
}
=== tests
output | Prints uppercased items and filtered sum | ALPHA\nBETA\nSum: 12
code | Uses continue and for-in | /\bcontinue\b[\s\S]*\bfor\s*\([^)]*\bin\b/
