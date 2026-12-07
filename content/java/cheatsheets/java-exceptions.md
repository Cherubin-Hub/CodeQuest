## Exceptions & Defensive Validation
- Handle runtime errors with `try { ... } catch (ExceptionType e) { ... } finally { ... }`.
- Read error details with `e.getMessage()`.
- Validate arguments eagerly: `throw new IllegalArgumentException("...")` or `IllegalStateException("...")`.
- Define custom domain exceptions by extending `Exception` or `RuntimeException` and calling `super(message)`.
- `finally` always runs whether an exception was thrown or not.