## Exceptions, Async & JSON
- **Exceptions**: `try { ... } on FormatException catch (e) { ... } catch (e) { ... } finally { ... }`. Use `throw` to signal errors.
- **`Future` & `async` / `await`**:
  - Mark async functions with `async` and return `Future<T>`.
  - `await Future.delayed(Duration(milliseconds: 10), () => 'done')` or `await Future.wait([...])`.
- **`Stream` & `async*`**:
  - Yield multiple async values over time with `Stream<T> gen() async* { yield x; }`.
  - Create from iterables via `Stream.fromIterable([...])` and iterate with `for (final item in stream)`.
- **JSON codec**: `jsonEncode(mapOrList)` serializes to JSON text; `jsonDecode(raw)` parses JSON into `Map` or `List`.
