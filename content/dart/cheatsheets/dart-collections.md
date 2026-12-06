## Collections & Records
- **`List<T>`**: Ordered, zero-indexed (`[1, 2, 3]`). Methods: `add`, `remove`, `contains`, `sort`, `join`, `sublist`.
- **`Set<T>`**: Unique unordered items (`{'a', 'b'}`). Supports `add`, `contains`, `union`, `intersection`.
- **`Map<K, V>`**: Key-value pairs (`{'id': 1}`). Empty `{}` is a `Map`. Use `containsKey`, `putIfAbsent`, `keys`, `values`.
- **Collection operators**: Spread `...items`, null-aware spread `...?maybeItems`, collection `if`, and collection `for`.
- **Dart 3 Records**: Immutable, fixed-size aggregates:
  - Positional: `var point = (10, 20);` → `point.$1`, `point.$2`.
  - Named: `var user = (name: 'Ada', role: 'Admin');` → `user.name`, `user.role`.
