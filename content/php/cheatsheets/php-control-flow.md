## Control Flow & Match
- **Strict equality**: Prefer `===` and `!==` over loose `==`.
- **`elseif` / `else`**: Branches conditionally; `<=>` spaceship compares `<`, `=`, `>` as `-1`, `0`, `1`.
- **`match ($x)` (PHP 8)**: Expression returning a value using strict comparison without fall-through:
  ```php
  $label = match ($code) {
    200, 201 => "OK",
    404 => "Not Found",
    default => "Error",
  };
  ```
- **Null coalescing**: `$name = $_GET['name'] ?? 'Guest';` (`??=` assigns only if `null`).
