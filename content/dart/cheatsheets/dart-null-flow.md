## Control Flow & Null Safety
- **Conditionals**: `if (...) { ... } else if (...) { ... } else { ... }` and ternary `cond ? a : b`.
- **Integer division**: `~/` truncates to `int` (`7 ~/ 2 == 3`).
- **Loops**: `for (var i = 0; i < n; i++)`, `for (final x in items)`, `while`, and `do ... while`.
- **Sound Null Safety**:
  - `String?` allows `null`; `String` does not.
  - `name ?? 'Guest'` falls back when `null`; `x ??= 0` assigns if `null`.
  - `user?.name` safely accesses a member on a nullable receiver; `val!` asserts non-null.
- **Dart 3 Switch Expression**:
  ```dart
  final label = switch (code) {
    200 => 'OK',
    404 => 'Not Found',
    _ => 'Unknown',
  };
  ```
- **`if-case` pattern**: `if (maybeName case var n) { print(n); }` binds non-null values safely.
