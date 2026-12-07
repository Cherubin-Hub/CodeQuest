## Exceptions and Safe Validation
- `throw IllegalArgumentException("...")` signals invalid inputs; `try { ... } catch (e: Exception) { ... }` is an expression that can return a fallback value.
- `require(cond) { "msg" }` throws `IllegalArgumentException` for invalid arguments; `check(cond) { "msg" }` throws `IllegalStateException` for invalid object state.
- Custom exceptions extend `Exception(message)` so callers can catch specific failure types.
- `runCatching { ... }` returns a `Result` you can handle functionally with `.getOrNull()`, `.getOrElse { ... }`, `.onSuccess { ... }`, and `.onFailure { ... }`.
