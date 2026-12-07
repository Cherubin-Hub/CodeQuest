## Exceptions and Defensive Validation
- Guard invalid inputs early with `throw new ArgumentException("...")`, `InvalidOperationException`, or `KeyNotFoundException`.
- Catch specific exceptions first, then broader `Exception ex`, using `ex.Message` for diagnostics.
- `finally` always runs whether an exception was thrown or not.
- Define custom domain exceptions by inheriting from `Exception`: `public class DomainException(string message) : Exception(message);`.
