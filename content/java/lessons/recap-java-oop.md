---
title: Recap: Bank Account Hierarchy
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine encapsulation (`private` / `protected`), `abstract class`, inheritance, `super(...)`, and `@Override` into a **Bank Account Hierarchy**.
=== task
1. Define `abstract class Account`:
   - `private final String id;`
   - `protected int balance;`
   - Constructor `Account(String id, int initialBalance)`
   - `public String getId()`, `public int getBalance()`
   - `public void deposit(int amount)` (adds if `amount > 0`)
   - `public abstract boolean withdraw(int amount);`
   - `@Override public String toString()` returning `id + ":$" + balance`
2. Define `class CheckingAccount extends Account`:
   - `private final int overdraftLimit;`
   - Constructor `CheckingAccount(String id, int balance, int overdraftLimit)` calling `super(id, balance)`
   - `@Override public boolean withdraw(int amount)`: if `amount > 0 && balance - amount >= -overdraftLimit`, subtract `amount` and return `true`, else return `false`.
3. In `main`:
   - Create `CheckingAccount acc = new CheckingAccount("CHK-1", 100, 50);`.
   - Call `acc.deposit(25);`, then `boolean ok1 = acc.withdraw(160);`, then `boolean ok2 = acc.withdraw(200);`.
   - Print `"ok1=" + ok1 + " ok2=" + ok2 + " Account=" + acc`.
=== hint
Notice that printing `Account=` + `acc` automatically calls your overridden `toString()` method!
=== starter
abstract class Account {
  private final String id;
  protected int balance;

  public Account(String id, int initialBalance) {
    this.id = id;
    this.balance = initialBalance;
  }

  public String getId() { return id; }
  public int getBalance() { return balance; }
  public void deposit(int amount) { if (amount > 0) balance += amount; }
  public abstract boolean withdraw(int amount);

  @Override
  public String toString() {
    return id + ":$" + balance;
  }
}

// Implement CheckingAccount extends Account

public class Main {
  public static void main(String[] args) {
    // Create CheckingAccount("CHK-1", 100, 50), deposit 25, withdraw 160 and 200, then print
  }
}
=== solution
abstract class Account {
  private final String id;
  protected int balance;

  public Account(String id, int initialBalance) {
    this.id = id;
    this.balance = initialBalance;
  }

  public String getId() { return id; }
  public int getBalance() { return balance; }
  public void deposit(int amount) { if (amount > 0) balance += amount; }
  public abstract boolean withdraw(int amount);

  @Override
  public String toString() {
    return id + ":$" + balance;
  }
}

class CheckingAccount extends Account {
  private final int overdraftLimit;

  public CheckingAccount(String id, int balance, int overdraftLimit) {
    super(id, balance);
    this.overdraftLimit = overdraftLimit;
  }

  @Override
  public boolean withdraw(int amount) {
    if (amount > 0 && balance - amount >= -overdraftLimit) {
      balance -= amount;
      return true;
    }
    return false;
  }
}

public class Main {
  public static void main(String[] args) {
    CheckingAccount acc = new CheckingAccount("CHK-1", 100, 50);
    acc.deposit(25);
    boolean ok1 = acc.withdraw(160);
    boolean ok2 = acc.withdraw(200);
    System.out.println("ok1=" + ok1 + " ok2=" + ok2 + " Account=" + acc);
  }
}
=== tests
output | Applies overdraft limit and formats with overridden toString | ok1=true ok2=false Account=CHK-1:$-35
code | Uses abstract Account, extends CheckingAccount, super, and toString | /\babstract\s+class\s+Account\b[\s\S]*toString\s*\([\s\S]*\bextends\s+Account\b[\s\S]*super\s*\(/