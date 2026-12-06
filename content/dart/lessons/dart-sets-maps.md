---
title: Sets and Maps
kind: theory_practice
xp: 15
---
=== theory
Dart provides **`Set`** for unique items and **`Map`** for key-value lookups:
```dart
final a = {'dart', 'web', 'dart'}; // {'dart', 'web'}
final b = {'web', 'cli'};
final shared = a.intersection(b); // {'web'}

final scores = {'Ada': 10};
scores['Lin'] = 15;
scores.putIfAbsent('Ada', () => 99); // keeps 10
```
Note: `{}` creates an empty `Map`.
=== task
1. Create `Set` `frontend = {'dart', 'web', 'ui'}` and `backend = {'dart', 'api', 'cli'}`.
2. Compute `shared = frontend.intersection(backend)` and `combined = frontend.union(backend)`.
3. Create `Map<String, int> inventory = {'coffee': 4, 'tea': 2};`.
   - Call `inventory.putIfAbsent('coffee', () => 10);` (stays `4`).
   - Call `inventory.putIfAbsent('matcha', () => 3);` (adds `3`).
4. Print:
   - `'Shared: ${shared.toList().join(',')}'`
   - `'Total unique: ${combined.length}'`
   - `'Inventory: coffee=${inventory['coffee']}, matcha=${inventory['matcha']}'`
=== hint
Use `.intersection(...)`, `.union(...)`, and `.putIfAbsent(key, () => value)`.
=== starter
void main() {
  final frontend = {'dart', 'web', 'ui'};
  final backend = {'dart', 'api', 'cli'};
  final Map<String, int> inventory = {'coffee': 4, 'tea': 2};
  // Compute shared, combined, update inventory, and print results
}
=== solution
void main() {
  final frontend = {'dart', 'web', 'ui'};
  final backend = {'dart', 'api', 'cli'};
  final shared = frontend.intersection(backend);
  final combined = frontend.union(backend);

  final Map<String, int> inventory = {'coffee': 4, 'tea': 2};
  inventory.putIfAbsent('coffee', () => 10);
  inventory.putIfAbsent('matcha', () => 3);

  print('Shared: ${shared.toList().join(',')}');
  print('Total unique: ${combined.length}');
  print('Inventory: coffee=${inventory['coffee']}, matcha=${inventory['matcha']}');
}
=== tests
output | Prints set operations and map putIfAbsent results | Shared: dart\nTotal unique: 5\nInventory: coffee=4, matcha=3
code | Uses Set intersection and union | /\.intersection\s*\([\s\S]*\.union\s*\(/
code | Uses Map putIfAbsent | /\.putIfAbsent\s*\(/
