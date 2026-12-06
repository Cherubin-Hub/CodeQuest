---
title: Generic Classes and Functions
kind: theory_practice
xp: 15
---
=== theory
**Generics** (`<T>`) let classes and functions work safely across any type while preserving static type checks:
```dart
class Result<T> {
  final T? data;
  final String? error;
  Result.ok(this.data) : error = null;
  Result.err(this.error) : data = null;
  bool get isOk => error == null;
}

T? firstOrNull<T>(List<T> items) => items.isEmpty ? null : items.first;
```
=== task
1. Define generic `class Box<T>`:
   - `final T value;`
   - `final String tag;`
   - `Box(this.value, {this.tag = 'default'});`
   - `String format() => '[$tag] $value';`
2. Write generic function `T? lastOrNull<T>(List<T> items) => items.isEmpty ? null : items.last;`.
3. In `main()`:
   - Create `b1 = Box<int>(42, tag: 'count')` and `b2 = Box<String>('ok', tag: 'status')`.
   - Print `b1.format()`, `b2.format()`, and `'Last: ${lastOrNull<String>(['a', 'b']) ?? 'none'}'`, `'Empty: ${lastOrNull<int>([]) ?? 'none'}'`.
=== hint
Declare `class Box<T>` and `T? lastOrNull<T>(List<T> items)`.
=== starter
// Define generic class Box<T> and generic function lastOrNull<T>

void main() {
  final b1 = Box<int>(42, tag: 'count');
  final b2 = Box<String>('ok', tag: 'status');
  print(b1.format());
  print(b2.format());
  print('Last: ${lastOrNull<String>(['a', 'b']) ?? 'none'}');
  print('Empty: ${lastOrNull<int>([]) ?? 'none'}');
}
=== solution
class Box<T> {
  final T value;
  final String tag;

  Box(this.value, {this.tag = 'default'});

  String format() => '[$tag] $value';
}

T? lastOrNull<T>(List<T> items) => items.isEmpty ? null : items.last;

void main() {
  final b1 = Box<int>(42, tag: 'count');
  final b2 = Box<String>('ok', tag: 'status');
  print(b1.format());
  print(b2.format());
  print('Last: ${lastOrNull<String>(['a', 'b']) ?? 'none'}');
  print('Empty: ${lastOrNull<int>([]) ?? 'none'}');
}
=== tests
output | Prints generic boxes and lastOrNull results | [count] 42\n[status] ok\nLast: b\nEmpty: none
code | Uses generic class Box<T> and function <T> | /\bclass\s+Box<T>[\s\S]*lastOrNull<T>/
