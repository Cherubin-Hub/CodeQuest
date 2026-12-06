## Exceptions & Modules
- Throw errors with `throw new InvalidArgumentException("msg");` and catch with `try { ... } catch (Exception $e) { ... } finally { ... }`.
- Load another PHP file once using `require_once "src/helpers.php";` (`require_once` fails loudly if missing).
- Inspect inputs safely using `isset()`, `empty()`, `is_array()`, `is_int()`, `is_numeric()`, and `filter` checks.
