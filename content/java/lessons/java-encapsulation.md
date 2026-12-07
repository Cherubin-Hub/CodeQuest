---
title: Encapsulation, final, and static
kind: theory_practice
xp: 10
---
=== theory
Encapsulation hides internal fields with `private` and exposes controlled `public` getters/setters. Use `final` on fields that never change after construction, and `static` for fields/methods shared by the entire class:
```java
class Counter {
  private static int created = 0;
  private final String name;
  private int value;
}
```
=== task
1. Define `class Wallet`:
   - `private static int totalWallets = 0;`
   - `private final String owner;`
   - `private int balance;`
   - Constructor `public Wallet(String owner, int balance)` that sets `this.owner = owner; this.balance = balance; totalWallets++;`
   - `public String getOwner()`, `public int getBalance()`, `public void deposit(int amount)` (adds if `amount > 0`), and `public static int getTotalWallets()`.
2. In `main`:
   - Create `Wallet w1 = new Wallet("Ada", 50);` and `Wallet w2 = new Wallet("Kai", 20);`.
   - Call `w1.deposit(30);` and `w1.deposit(-10);`.
   - Print `w1.getOwner() + "=" + w1.getBalance() + " Wallets=" + Wallet.getTotalWallets()`.
=== hint
Increment `totalWallets++` inside the constructor and guard `deposit` with `if (amount > 0) balance += amount;`.
=== starter
class Wallet {
  // Add private static totalWallets, private final owner, private balance, constructor, getters, deposit, getTotalWallets
}

public class Main {
  public static void main(String[] args) {
    // Create two wallets, deposit 30 and -10 into w1, and print summary
  }
}
=== solution
class Wallet {
  private static int totalWallets = 0;
  private final String owner;
  private int balance;

  public Wallet(String owner, int balance) {
    this.owner = owner;
    this.balance = balance;
    totalWallets++;
  }

  public String getOwner() {
    return owner;
  }

  public int getBalance() {
    return balance;
  }

  public void deposit(int amount) {
    if (amount > 0) {
      balance += amount;
    }
  }

  public static int getTotalWallets() {
    return totalWallets;
  }
}

public class Main {
  public static void main(String[] args) {
    Wallet w1 = new Wallet("Ada", 50);
    Wallet w2 = new Wallet("Kai", 20);
    w1.deposit(30);
    w1.deposit(-10);
    System.out.println(w1.getOwner() + "=" + w1.getBalance() + " Wallets=" + Wallet.getTotalWallets());
  }
}
=== tests
output | Encapsulates balance and tracks static wallet count | Ada=80 Wallets=2
code | Uses private, final, static, and public getters | /\bprivate\s+static\b[\s\S]*\bprivate\s+final\b[\s\S]*Wallet\.getTotalWallets/