---
title: Classes, Properties & Methods
kind: theory_practice
xp: 10
---
=== theory
Define blueprints with `class`, declare typed properties, initialize inside `__construct`, and access members with `$this->`:
```php
<?php
class Counter {
  public int $count = 0;
  public function increment(): void {
    $this->count++;
  }
}
```
=== task
Build a `BankAccount` class:
1. Declare `private float $balance` (starting at `0`) set inside `__construct(float $initial)`.
2. Add `public function deposit(float $amount): void` adding `$amount` to `$this->balance`.
3. Add `public function getBalance(): float` returning `$this->balance`.
Create `$acct = new BankAccount(100);`, call `$acct->deposit(45);`, and echo `$acct->getBalance()` (`145`).
=== hint
Use `$this->balance = $initial;` in `__construct` and `$this->balance += $amount;` in `deposit`.
=== starter
<?php
class BankAccount {
  private float $balance = 0;

  public function __construct(float $initial) {
    // Initialize balance
  }

  public function deposit(float $amount): void {
    // Add amount
  }

  public function getBalance(): float {
    return 0;
  }
}

$acct = new BankAccount(100);
$acct->deposit(45);
echo $acct->getBalance();
=== solution
<?php
class BankAccount {
  private float $balance = 0;

  public function __construct(float $initial) {
    $this->balance = $initial;
  }

  public function deposit(float $amount): void {
    $this->balance += $amount;
  }

  public function getBalance(): float {
    return $this->balance;
  }
}

$acct = new BankAccount(100);
$acct->deposit(45);
echo $acct->getBalance();
=== tests
output | Prints updated balance 145 | 145
expr | Deposit mutates balance across multiple calls | $evalPhp('$a = new BankAccount(25); $a->deposit(10); $a->deposit(15); return $a->getBalance();') === 50
