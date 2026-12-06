---
title: Hello, Dart
kind: theory_practice
xp: 10
---
=== theory
Every Dart program starts executing inside a `main()` function. Use `print()` to write output to the console, ending each statement with a semicolon `;`:
```dart
void main() {
  print('Hello, World!');
}
```
Dart supports both single quotes `'...'` and double quotes `"..."` for strings.
=== task
Write a `main()` function that prints two lines:
1. `Dart 3 Ready`
2. `Welcome to CodeQuest`
=== hint
Call `print('Dart 3 Ready');` followed by `print('Welcome to CodeQuest');` inside `void main()`.
=== starter
void main() {
  // Print the two welcome lines
}
=== solution
void main() {
  print('Dart 3 Ready');
  print('Welcome to CodeQuest');
}
=== tests
output | Prints both welcome lines | Dart 3 Ready\nWelcome to CodeQuest
code | Uses print() inside main() | /void\s+main\s*\(\)[\s\S]*print\s*\(/
