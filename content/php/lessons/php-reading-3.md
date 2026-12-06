---
title: Refactor Duplicated Formatting Into a Trait
kind: theory_practice
xp: 15
---
=== theory
Both `Invoice` and `Receipt` classes copy the exact same `formatCents(int $cents): string` helper (`"$12.50"`). Extract it into a reusable `trait MoneyFormatting` and `use MoneyFormatting;` inside both classes.
=== task
1. Define `trait MoneyFormatting` with `public function formatCents(int $cents): string` returning `"$" . number_format($cents / 100, 2)`.
2. Have both `Invoice` and `Receipt` `use MoneyFormatting;`, removing duplicated methods, and implement `label(): string` calling `$this->formatCents($this->cents)`.
=== hint
Put `use MoneyFormatting;` inside both classes and drop any manual `number_format` duplication from each class!
=== starter
<?php
// Define trait MoneyFormatting

class Invoice {
  public function __construct(public int $cents) {}
  public function label(): string {
    return "Invoice: $" . number_format($this->cents / 100, 2);
  }
}

class Receipt {
  public function __construct(public int $cents) {}
  public function label(): string {
    return "Receipt: $" . number_format($this->cents / 100, 2);
  }
}

echo (new Invoice(1950))->label() . "\n";
echo (new Receipt(400))->label();
=== solution
<?php
trait MoneyFormatting {
  public function formatCents(int $cents): string {
    return "$" . number_format($cents / 100, 2);
  }
}

class Invoice {
  use MoneyFormatting;
  public function __construct(public int $cents) {}
  public function label(): string {
    return "Invoice: " . $this->formatCents($this->cents);
  }
}

class Receipt {
  use MoneyFormatting;
  public function __construct(public int $cents) {}
  public function label(): string {
    return "Receipt: " . $this->formatCents($this->cents);
  }
}

echo (new Invoice(1950))->label() . "\n";
echo (new Receipt(400))->label();
=== tests
output | Prints formatted Invoice and Receipt labels | Invoice: $19.50\nReceipt: $4.00
code | Extracts shared logic into MoneyFormatting trait | /trait\s+MoneyFormatting[\s\S]*use\s+MoneyFormatting[\s\S]*use\s+MoneyFormatting/
