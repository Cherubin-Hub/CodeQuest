---
title: Reading Exception Flows Across Files
kind: theory_practice
xp: 10
---
=== theory
When a domain class throws checked or runtime exceptions, `Main.java` inspects the exception types declared in the domain file and handles each failure mode cleanly.
=== task
Read `LedgerAccount.java` and complete `Main.java`:
1. Create `LedgerAccount acc = new LedgerAccount("ACC-7", 100);`.
2. Call `acc.withdraw(40);`.
3. Freeze the account (`acc.freeze();`)? Wait — first attempt `acc.withdraw(200);` inside `try / catch (InsufficientFundsException e)` and print `"Funds: " + e.getMessage()`.
4. Call `acc.freeze();`, then attempt `acc.withdraw(10);` inside `try / catch (IllegalStateException e)` and print `"State: " + e.getMessage()`.
5. Print `"Balance=" + acc.getBalance()`.
=== hint
Look at `LedgerAccount.withdraw`: it throws `IllegalStateException` if frozen, `IllegalArgumentException` if `amount <= 0`, and `InsufficientFundsException` if `amount > balance`.
=== starter
==> Main.java <==
public class Main {
  public static void main(String[] args) {
    LedgerAccount acc = new LedgerAccount("ACC-7", 100);
    // Withdraw 40, try withdrawing 200, freeze(), try withdrawing 10, and print Balance
  }
}

==> LedgerAccount.java <==
class InsufficientFundsException extends Exception {
  public InsufficientFundsException(String msg) { super(msg); }
}

public class LedgerAccount {
  private final String id;
  private int balance;
  private boolean frozen = false;

  public LedgerAccount(String id, int balance) {
    this.id = id;
    this.balance = balance;
  }

  public void freeze() { frozen = true; }
  public int getBalance() { return balance; }

  public void withdraw(int amount) throws InsufficientFundsException {
    if (frozen) throw new IllegalStateException("Account " + id + " is frozen");
    if (amount <= 0) throw new IllegalArgumentException("Amount must be > 0");
    if (amount > balance) throw new InsufficientFundsException("Short by " + (amount - balance));
    balance -= amount;
  }
}
=== solution
==> Main.java <==
public class Main {
  public static void main(String[] args) {
    LedgerAccount acc = new LedgerAccount("ACC-7", 100);
    try {
      acc.withdraw(40);
      acc.withdraw(200);
    } catch (InsufficientFundsException e) {
      System.out.println("Funds: " + e.getMessage());
    }
    acc.freeze();
    try {
      acc.withdraw(10);
    } catch (IllegalStateException e) {
      System.out.println("State: " + e.getMessage());
    } catch (InsufficientFundsException e) {
      System.out.println("Funds: " + e.getMessage());
    }
    System.out.println("Balance=" + acc.getBalance());
  }
}

==> LedgerAccount.java <==
class InsufficientFundsException extends Exception {
  public InsufficientFundsException(String msg) { super(msg); }
}

public class LedgerAccount {
  private final String id;
  private int balance;
  private boolean frozen = false;

  public LedgerAccount(String id, int balance) {
    this.id = id;
    this.balance = balance;
  }

  public void freeze() { frozen = true; }
  public int getBalance() { return balance; }

  public void withdraw(int amount) throws InsufficientFundsException {
    if (frozen) throw new IllegalStateException("Account " + id + " is frozen");
    if (amount <= 0) throw new IllegalArgumentException("Amount must be > 0");
    if (amount > balance) throw new InsufficientFundsException("Short by " + (amount - balance));
    balance -= amount;
  }
}
=== tests
output | Catches InsufficientFundsException and IllegalStateException | Funds: Short by 140\nState: Account ACC-7 is frozen\nBalance=60
code | Catches both InsufficientFundsException and IllegalStateException | /InsufficientFundsException[\s\S]*IllegalStateException/