---
title: Strings, Interpolation, and Raw Strings
kind: theory_practice
xp: 10
---
=== theory
Dart strings support clean interpolation:
- `$name` inserts a variable's value
- `${expr}` evaluates an expression (`${price * qty}`)
- `r'...'` creates a **raw string** where backslashes and `$` are kept literal
- Common methods: `.trim()`, `.toUpperCase()`, `.contains()`, `.replaceAll()`

```dart
final item = 'mug';
print('Item: ${item.toUpperCase()}');
print(r'Path: C:\dart\bin');
```
=== task
Given `rawName = '  ada lovelace  '` and `xp = 40`:
1. Create `clean = rawName.trim().toUpperCase()`.
2. Create `badge = 'Hero: $clean (+${xp * 2} XP)'`.
3. Create a raw string `path = r'C:\dart\lessons'`.
4. Print `badge` on the first line and `path` on the second line.
=== hint
Use `r'C:\dart\lessons'` so `\d` and `\l` are not treated as escapes.
=== starter
void main() {
  final rawName = '  ada lovelace  ';
  final xp = 40;
  // Build clean, badge, path and print them
}
=== solution
void main() {
  final rawName = '  ada lovelace  ';
  final xp = 40;
  final clean = rawName.trim().toUpperCase();
  final badge = 'Hero: $clean (+${xp * 2} XP)';
  final path = r'C:\dart\lessons';
  print(badge);
  print(path);
}
=== tests
output | Prints normalized badge and raw Windows path | Hero: ADA LOVELACE (+80 XP)\nC:\dart\lessons
code | Uses expression interpolation ${...} | /\$\{[^}]+\}/
code | Uses a raw string literal r'...' | /\br['"]/
