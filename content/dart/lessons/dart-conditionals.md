---
title: Conditionals and Operators
kind: theory_practice
xp: 10
---
=== theory
Dart uses `if`, `else if`, `else`, and the ternary operator `cond ? a : b`. Conditions must evaluate to a `bool` (Dart has no truthy/falsy ints or strings).
Integer division uses `~/` (`7 ~/ 2` evaluates to `3`), while `/` always produces a `double`.
```dart
final quotient = 7 ~/ 2; // 3
final tier = score >= 90 ? 'Gold' : 'Silver';
```
=== task
Write `String classifyScore(int total, int count)`:
1. Compute `avg = total ~/ count` (truncating integer division).
2. Return `'High'` if `avg >= 80`, `'Pass'` if `avg >= 50`, else `'Retry'`.
3. In `main()`, print `classifyScore(255, 3)` and `classifyScore(120, 3)` on separate lines.
=== hint
Use `total ~/ count` for integer division and `if / else if / else`.
=== starter
String classifyScore(int total, int count) {
  // Compute avg with ~/ and return High, Pass, or Retry
  return '';
}

void main() {
  print(classifyScore(255, 3));
  print(classifyScore(120, 3));
}
=== solution
String classifyScore(int total, int count) {
  final avg = total ~/ count;
  if (avg >= 80) {
    return 'High';
  } else if (avg >= 50) {
    return 'Pass';
  } else {
    return 'Retry';
  }
}

void main() {
  print(classifyScore(255, 3));
  print(classifyScore(120, 3));
}
=== tests
output | Prints High and Retry | High\nRetry
code | Uses truncating integer division ~/ | /~\//
