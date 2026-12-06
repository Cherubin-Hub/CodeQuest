---
title: Factory Constructors and Cascade Operator
kind: theory_practice
xp: 15
---
=== theory
A **`factory`** constructor can return a cached instance or compute fields before creating an object.
The **cascade operator (`..`)** lets you configure an object and call methods on it in a single fluent chain, returning the original object:
```dart
final user = User()
  ..name = 'Ada'
  ..role = 'Admin'
  ..activate();
```
=== task
1. Define `class Logger`:
   - `static final Map<String, Logger> _pool = {};`
   - `final String name;`
   - `bool enabled = false;`
   - `final List<String> entries = [];`
   - Private/internal constructor `Logger._create(this.name);`
   - `factory Logger.named(String name)`: if `_pool.containsKey(name)` return `_pool[name]!`, else create `Logger._create(name)`, store in `_pool[name]`, and return it.
   - Method `void log(String msg) { if (enabled) entries.add('[$name] $msg'); }`
2. In `main()`:
   - Get `a = Logger.named('app')` and use cascade `..enabled = true..log('Boot')..log('Ready')`.
   - Get `b = Logger.named('app')` and verify `identical(a, b)` and `b.entries.length`.
   - Print `'Same: ${identical(a, b)}, Logs: ${b.entries.join(' | ')}'`.
=== hint
Use `a..enabled = true..log('Boot')..log('Ready');` to mutate and log in one cascade chain.
=== starter
class Logger {
  static final Map<String, Logger> _pool = {};
  final String name;
  bool enabled = false;
  final List<String> entries = [];

  Logger._create(this.name);

  // Add factory Logger.named(String name) and log(String msg)
}

void main() {
  final a = Logger.named('app')
    ..enabled = true
    ..log('Boot')
    ..log('Ready');
  final b = Logger.named('app');
  print('Same: ${identical(a, b)}, Logs: ${b.entries.join(' | ')}');
}
=== solution
class Logger {
  static final Map<String, Logger> _pool = {};
  final String name;
  bool enabled = false;
  final List<String> entries = [];

  Logger._create(this.name);

  factory Logger.named(String name) {
    if (Logger._pool.containsKey(name)) {
      return Logger._pool[name]!;
    }
    final created = Logger._create(name);
    Logger._pool[name] = created;
    return created;
  }

  void log(String msg) {
    if (enabled) {
      entries.add('[$name] $msg');
    }
  }
}

void main() {
  final a = Logger.named('app')
    ..enabled = true
    ..log('Boot')
    ..log('Ready');
  final b = Logger.named('app');
  print('Same: ${identical(a, b)}, Logs: ${b.entries.join(' | ')}');
}
=== tests
output | Reuses pooled Logger instance via factory and records cascaded logs | Same: true, Logs: [app] Boot | [app] Ready
code | Uses factory constructor and .. cascade | /\bfactory\s+Logger\.named\b[\s\S]*\.\.enabled\b/
