---
title: Exceptions: try, on, catch, and finally
kind: theory_practice
xp: 15
---
=== theory
Use `try / on / catch / finally` to handle runtime errors cleanly:
- `on SpecificException catch (e)` handles a specific error type (like `FormatException` from `int.parse`).
- `catch (e)` handles any remaining error.
- `throw` raises an error; `finally` always runs for cleanup.

```dart
try {
  final n = int.parse('42a');
  print(n);
} on FormatException catch (e) {
  print('Bad number: $e');
} finally {
  print('Done');
}
```
=== task
Write `int parsePositiveInt(String raw)`:
1. Inside `try`:
   - Parse `final val = int.parse(raw);`
   - If `val <= 0`, `throw 'Must be positive';`.
   - Return `val`.
2. Catch `on FormatException` and return `-1`.
3. Catch any other error with `catch (e)` and return `-2`.
4. In `main()`:
   - Print `parsePositiveInt('25')`
   - Print `parsePositiveInt('oops')`
   - Print `parsePositiveInt('-4')`
   - Include a `try { ... } finally { print('Validation complete'); }` block around the three prints (or print `'Validation complete'` in `finally`).
=== hint
Place `on FormatException { return -1; }` before `catch (e) { return -2; }`.
=== starter
int parsePositiveInt(String raw) {
  // Parse with int.parse, validate > 0, and handle FormatException vs general errors
  return 0;
}

void main() {
  try {
    print(parsePositiveInt('25'));
    print(parsePositiveInt('oops'));
    print(parsePositiveInt('-4'));
  } finally {
    // Print 'Validation complete'
  }
}
=== solution
int parsePositiveInt(String raw) {
  try {
    final val = int.parse(raw);
    if (val <= 0) {
      throw 'Must be positive';
    }
    return val;
  } on FormatException {
    return -1;
  } catch (e) {
    return -2;
  }
}

void main() {
  try {
    print(parsePositiveInt('25'));
    print(parsePositiveInt('oops'));
    print(parsePositiveInt('-4'));
  } finally {
    print('Validation complete');
  }
}
=== tests
output | Parses valid, format-error, and negative inputs with finally cleanup | 25\n-1\n-2\nValidation complete
code | Uses on FormatException, catch, throw, and finally | /\bon\s+FormatException\b[\s\S]*\bcatch\s*\([\s\S]*\bfinally\b/
