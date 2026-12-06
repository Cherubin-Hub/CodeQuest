## Object-Oriented PHP 8
- **Promoted constructor properties**:
  ```php
  class User {
    public function __construct(public string $name, private int $age = 0) {}
  }
  ```
- Access members via `$this->prop` and `$obj->method()`, statics via `self::$count` / `ClassName::CONST`.
- Reuse contracts via `interface` + `implements` and shared methods via `trait` + `use`.
- **Enums (PHP 8.1+)**: `enum Status { case Pending; case Paid; }` accessed via `Status::Paid`.
