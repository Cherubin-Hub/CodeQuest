---
title: Lists, Spreads, and Collection Control Flow
kind: theory_practice
xp: 10
---
=== theory
Dart `List`s are ordered, zero-indexed collections that support **spread** (`...`), **collection `if`**, and **collection `for`**:
```dart
final core = ['dart', 'flutter'];
final extra = ['cli'];
final all = [
  ...core,
  if (extra.isNotEmpty) ...extra,
  for (final n in [1, 2]) 'v$n',
];
```
Mutate lists with `.add()`, `.remove()`, `.sort()`, and format with `.join(', ')`.
=== task
Given `core = ['core', 'cli']`, `List<String>? plugins = ['lint']`, and `includeBeta = true`:
1. Build `features` using spread (`...core`), collection `if` (`if (plugins != null) ...plugins` and `if (includeBeta) 'beta'`), and collection `for` (`for (final n in [1, 2]) 'stage-$n'`).
2. Call `features.sort()`.
3. Assign `topLabel = features.join(' | ')` and print `topLabel`.
=== hint
Combine `[...core, if (plugins != null) ...plugins, if (includeBeta) 'beta', for (final n in [1, 2]) 'stage-$n']`, then call `features.sort();`.
=== starter
var topLabel = '';

void main() {
  final core = ['core', 'cli'];
  List<String>? plugins = ['lint'];
  final includeBeta = true;
  // Build features list using ..., collection if, and collection for
  print(topLabel);
}
=== solution
var topLabel = '';

void main() {
  final core = ['core', 'cli'];
  List<String>? plugins = ['lint'];
  final includeBeta = true;
  final features = [
    ...core,
    if (plugins != null) ...plugins,
    if (includeBeta) 'beta',
    for (final n in [1, 2]) 'stage-$n',
  ];
  features.sort();
  topLabel = features.join(' | ');
  print(topLabel);
}
=== tests
output | Prints sorted joined features | beta | cli | core | lint | stage-1 | stage-2
code | Uses spread ... and collection if | /\.\.\.core[\s\S]*\bif\s*\(/
code | Uses collection for | /\[\s*[\s\S]*\bfor\s*\(/
