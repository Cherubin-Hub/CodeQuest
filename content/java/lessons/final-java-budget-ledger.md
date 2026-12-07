---
title: Challenge: Budget Ledger Engine
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `enum`, `interface`, `record`, `ArrayList`, `Stream`, and `try/catch` into a **Budget Ledger**.
=== task
1. Define `enum EntryKind { INCOME(1), EXPENSE(-1); ... }` with `public int sign()`.
2. Define `interface Reportable { String line(); }`.
3. Define `record LedgerEntry(String label, EntryKind kind, int amount) implements Reportable`:
   - `public int signedAmount()` returning `kind.sign() * amount`.
   - `@Override public String line()` returning `kind.name() + ":" + label + "=" + signedAmount()`.
4. Define `class Ledger`:
   - `private final List<LedgerEntry> entries = new ArrayList<>();`
   - `public void record(String label, EntryKind kind, int amount)`: if `amount <= 0`, `throw new IllegalArgumentException("Amount must be positive");`, otherwise add `new LedgerEntry(label, kind, amount)`.
   - `public int netBalance()` using `.stream().map(LedgerEntry::signedAmount).reduce(0, (a, b) -> a + b)`.
   - `public List<LedgerEntry> entries()` returning `entries`.
5. In `main`:
   - Record `("Salary", EntryKind.INCOME, 2500)`, `("Rent", EntryKind.EXPENSE, 1100)`, `("Food", EntryKind.EXPENSE, 350)`.
   - Try recording `("Bad", EntryKind.EXPENSE, -50)` inside `try / catch (IllegalArgumentException e)` and print `"Err: " + e.getMessage()`.
   - Print `"Net=" + ledger.netBalance()` and `e.line()` for each entry.
=== hint
Multiply `kind.sign() * amount` in `signedAmount()` so `INCOME` contributes positive amounts and `EXPENSE` contributes negative amounts.
=== starter
import java.util.ArrayList;
import java.util.List;

enum EntryKind {
  INCOME(1), EXPENSE(-1);
  private final int sign;
  EntryKind(int sign) { this.sign = sign; }
  public int sign() { return sign; }
}

interface Reportable {
  String line();
}

// Implement record LedgerEntry and class Ledger

public class Main {
  public static void main(String[] args) {
    // Record Salary(2500), Rent(1100), Food(350), catch Bad(-50), and print Net + lines
  }
}
=== solution
import java.util.ArrayList;
import java.util.List;

enum EntryKind {
  INCOME(1), EXPENSE(-1);
  private final int sign;
  EntryKind(int sign) { this.sign = sign; }
  public int sign() { return sign; }
}

interface Reportable {
  String line();
}

record LedgerEntry(String label, EntryKind kind, int amount) implements Reportable {
  public int signedAmount() {
    return kind.sign() * amount;
  }

  @Override
  public String line() {
    return kind.name() + ":" + label + "=" + signedAmount();
  }
}

class Ledger {
  private final List<LedgerEntry> entries = new ArrayList<>();

  public void record(String label, EntryKind kind, int amount) {
    if (amount <= 0) {
      throw new IllegalArgumentException("Amount must be positive");
    }
    entries.add(new LedgerEntry(label, kind, amount));
  }

  public int netBalance() {
    return entries.stream().map(LedgerEntry::signedAmount).reduce(0, (a, b) -> a + b);
  }

  public List<LedgerEntry> entries() {
    return entries;
  }
}

public class Main {
  public static void main(String[] args) {
    Ledger ledger = new Ledger();
    ledger.record("Salary", EntryKind.INCOME, 2500);
    ledger.record("Rent", EntryKind.EXPENSE, 1100);
    ledger.record("Food", EntryKind.EXPENSE, 350);
    try {
      ledger.record("Bad", EntryKind.EXPENSE, -50);
    } catch (IllegalArgumentException e) {
      System.out.println("Err: " + e.getMessage());
    }
    System.out.println("Net=" + ledger.netBalance());
    for (LedgerEntry e : ledger.entries()) {
      System.out.println(e.line());
    }
  }
}
=== tests
output | Records ledger entries, catches invalid amount, and computes net balance | Err: Amount must be positive\nNet=1050\nINCOME:Salary=2500\nEXPENSE:Rent=-1100\nEXPENSE:Food=-350
code | Combines enum, interface, record, Stream, and try/catch | /\benum\s+EntryKind\b[\s\S]*\brecord\s+LedgerEntry\b[\s\S]*\.stream\s*\([\s\S]*\bcatch\s*\(/