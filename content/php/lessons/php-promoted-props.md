---
title: Promoted Constructor Properties
kind: theory_practice
xp: 10
---
=== theory
**PHP 8 Constructor Property Promotion** cuts boilerplate in half — adding `public`, `private`, or `readonly` directly to constructor parameters declares and assigns the properties automatically:
```php
<?php
class Product {
  public function __construct(
    public readonly string $sku,
    public float $price,
  ) {}
}
```
=== task
Write a `User` class using promoted constructor properties:
1. Promote `public readonly string $username`, `public string $role = "member"`, and `private int $points = 0`.
2. Add `public function addPoints(int $pts): void` adding `$pts` to `$this->points`.
3. Add `public function summary(): string` returning `"{$this->username} ({$this->role}) - {$this->points} pts"`.
Create `$u = new User("lin", "admin");`, call `$u->addPoints(50);`, and echo `$u->summary()`.
=== hint
Notice empty constructor braces `{}` follow promoted parameter lists when no extra setup logic is needed!
=== starter
<?php
class User {
  // Declare promoted properties in __construct

  public function addPoints(int $pts): void {
  }

  public function summary(): string {
    return "";
  }
}

$u = new User("lin", "admin");
$u->addPoints(50);
echo $u->summary();
=== solution
<?php
class User {
  public function __construct(
    public readonly string $username,
    public string $role = "member",
    private int $points = 0,
  ) {}

  public function addPoints(int $pts): void {
    $this->points += $pts;
  }

  public function summary(): string {
    return "{$this->username} ({$this->role}) - {$this->points} pts";
  }
}

$u = new User("lin", "admin");
$u->addPoints(50);
echo $u->summary();
=== tests
output | Prints user summary line | lin (admin) - 50 pts
code | Uses constructor property promotion | /__construct\s*\([\s\S]*public\s+(?:readonly\s+)?string\s+\$username/
expr | Default role works when omitted | $evalPhp('$m = new User("sam"); return $m->summary();') === "sam (member) - 0 pts"
