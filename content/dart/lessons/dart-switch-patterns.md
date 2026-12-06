---
title: Switch Expressions and if-case
kind: theory_practice
xp: 15
---
=== theory
Dart 3 introduces **switch expressions** (no `break` needed, `_` is the wildcard default) and **`if-case`** pattern matching:
```dart
final message = switch (status) {
  200 => 'OK',
  404 => 'Not Found',
  _ => 'Error',
};

if (maybeCode case var code) {
  print('Code: $code');
}
```
=== task
1. Write `String statusLabel(int code)` using a Dart 3 `switch` expression:
   - `200` => `'OK'`
   - `201` => `'Created'`
   - `404` => `'Not Found'`
   - `_` => `'Server Error'`
2. In `main()`, given `String? token = 'dart-3';`, use `if (token case var value)` to print `'Token: $value'`.
3. Also print `statusLabel(201)` and `statusLabel(500)`.
=== hint
Use `return switch (code) { 200 => 'OK', ... };` and `if (token case var value) { print('Token: $value'); }`.
=== starter
String statusLabel(int code) {
  // Use a Dart 3 switch expression
  return '';
}

void main() {
  String? token = 'dart-3';
  // Use if-case on token, then print statusLabel(201) and statusLabel(500)
}
=== solution
String statusLabel(int code) {
  return switch (code) {
    200 => 'OK',
    201 => 'Created',
    404 => 'Not Found',
    _ => 'Server Error',
  };
}

void main() {
  String? token = 'dart-3';
  if (token case var value) {
    print('Token: $value');
  }
  print(statusLabel(201));
  print(statusLabel(500));
}
=== tests
output | Prints matched token and switch expression labels | Token: dart-3\nCreated\nServer Error
code | Uses switch expression syntax => | /\bswitch\s*\([^)]+\)\s*\{[\s\S]*=>/
code | Uses if-case pattern | /\bif\s*\([^)]*\bcase\b/
