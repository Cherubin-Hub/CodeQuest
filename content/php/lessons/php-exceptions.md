---
title: Exceptions & try/catch/finally
kind: theory_practice
xp: 10
---
=== theory
Signal invalid states explicitly with `throw new InvalidArgumentException(...)` and handle them cleanly using `try { ... } catch (Exception $e) { ... } finally { ... }`.
=== task
1. Implement `divide(float $a, float $b): float` throwing `new InvalidArgumentException("Division by zero")` when `$b === 0.0`.
2. Wrap `divide(10, 0)` in `try/catch (InvalidArgumentException $e)` printing `"Error: " . $e->getMessage()` in `catch`, and `"Done"` in `finally`.
=== hint
Notice `$b == 0` handles both integer `0` and float `0.0` cleanly inside `divide`.
=== starter
<?php
function divide(float $a, float $b): float {
  // Throw InvalidArgumentException when $b is 0
  return $a / $b;
}

try {
  echo divide(10, 0) . "\n";
} catch (InvalidArgumentException $e) {
  // Print Error: message
} finally {
  // Print Done
}
=== solution
<?php
function divide(float $a, float $b): float {
  if ($b == 0) {
    throw new InvalidArgumentException("Division by zero");
  }
  return $a / $b;
}

try {
  echo divide(10, 0) . "\n";
} catch (InvalidArgumentException $e) {
  echo "Error: " . $e->getMessage() . "\n";
} finally {
  echo "Done";
}
=== tests
output | Catches division error and runs finally | Error: Division by zero\nDone
expr | Valid division returns quotient | $call("divide", 15, 3) === 5
