---
title: PHP 8 Enums
kind: theory_practice
xp: 10
---
=== theory
PHP 8.1+ introduces first-class `enum` types that eliminate typo-prone magic strings and pair cleanly with `match`:
```php
<?php
enum OrderStatus {
  case Pending;
  case Shipped;
  case Delivered;
}
```
Access enum cases with `OrderStatus::Pending` and inspect their name with `$status->name`.
=== task
1. Define `enum Priority { case Low; case Medium; case High; }`.
2. Write `slaHours(Priority $p): int` using `match ($p)`:
   - `Priority::High` → `2`
   - `Priority::Medium` → `12`
   - `Priority::Low` → `48`
3. Echo `Priority::High->name . ": " . slaHours(Priority::High) . "h"` (`High: 2h`).
=== hint
Because PHP enum cases are singletons, strict `match ($p)` compares `Priority::High` directly!
=== starter
<?php
// Define enum Priority and slaHours(Priority $p): int
=== solution
<?php
enum Priority {
  case Low;
  case Medium;
  case High;
}

function slaHours(Priority $p): int {
  return match ($p) {
    Priority::High => 2,
    Priority::Medium => 12,
    Priority::Low => 48,
  };
}

echo Priority::High->name . ": " . slaHours(Priority::High) . "h";
=== tests
output | Prints High: 2h | High: 2h
expr | Enum match returns SLA for every case | $evalPhp('return slaHours(Priority::Medium) === 12 && slaHours(Priority::Low) === 48;')
