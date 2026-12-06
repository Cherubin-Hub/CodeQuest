---
title: Variables, Types, and final vs const
kind: theory_practice
xp: 10
---
=== theory
Dart is statically typed with type inference via `var`:
- Core types: `int`, `double`, `String`, `bool`
- `final` variables can be assigned only once (at runtime)
- `const` variables are compile-time constants

```dart
const String appName = 'CodeQuest';
final int level = 1;
var score = 95.5;
bool active = true;
```
=== task
Inside `main()`:
1. Declare a `const String language = 'Dart';`
2. Declare a `final int version = 3;`
3. Declare `double rating = 4.9;` and `bool ready = true;`
4. Print: `Dart 3 | 4.9 | true` using those variables.
=== hint
You can print `'${language} ${version} | ${rating} | ${ready}'` or `$language $version | $rating | $ready`.
=== starter
void main() {
  // Declare language, version, rating, ready and print them
}
=== solution
void main() {
  const String language = 'Dart';
  final int version = 3;
  double rating = 4.9;
  bool ready = true;
  print('$language $version | $rating | $ready');
}
=== tests
output | Prints formatted variable summary | Dart 3 | 4.9 | true
code | Uses const and final | /\bconst\b[\s\S]*\bfinal\b/
code | Declares double and bool | /\bdouble\b[\s\S]*\bbool\b/
