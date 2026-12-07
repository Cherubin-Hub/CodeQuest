---
title: Classes, Constructors, and Properties
kind: theory_practice
xp: 10
---
=== theory
A `class` groups data and behavior together with constructors and properties:
- Auto-properties: `public string Name { get; set; }`, or read-only from outside with `{ get; private set; }`
- Computed properties: `public bool IsLow => Stock < 5;`
- Constructors initialize fields/properties using `this`:
```csharp
public class Wallet
{
    public string Owner { get; }
    public decimal Balance { get; private set; }
    public bool IsEmpty => Balance == 0m;

    public Wallet(string owner, decimal initial = 0m)
    {
        this.Owner = owner;
        Balance = initial;
    }

    public void Deposit(decimal amount) => Balance += amount;
}
```
=== task
1. Define `class BankAccount`:
   - `public string Owner { get; }`
   - `public decimal Balance { get; private set; }`
   - Computed property `public bool IsOverdrawn => Balance < 0m;`
   - Constructor `public BankAccount(string owner, decimal initial = 0m)` setting `this.Owner = owner;` and `Balance = initial;`.
   - `public void Deposit(decimal amount)` adding `amount` to `Balance`.
   - `public bool Withdraw(decimal amount)`: if `amount > Balance`, return `false`; otherwise subtract `amount` and return `true`.
2. Create `var acct = new BankAccount("Ada", 100m);`, deposit `50m`, withdraw `30m`, and store `bool blocked = acct.Withdraw(200m);`.
3. Print `$"{acct.Owner}:{acct.Balance} overdrawn={acct.IsOverdrawn} blocked={blocked}"`.
=== hint
Use `{ get; private set; }` for `Balance` so external code reads it cleanly while `Deposit` and `Withdraw` update it internally.
=== starter
class BankAccount
{
    // Add Owner, Balance, IsOverdrawn, constructor, Deposit, and Withdraw
}

var acct = new BankAccount("Ada", 100m);
// Deposit 50m, withdraw 30m, attempt withdrawing 200m, and print summary
=== solution
class BankAccount
{
    public string Owner { get; }
    public decimal Balance { get; private set; }
    public bool IsOverdrawn => Balance < 0m;

    public BankAccount(string owner, decimal initial = 0m)
    {
        this.Owner = owner;
        Balance = initial;
    }

    public void Deposit(decimal amount) => Balance += amount;

    public bool Withdraw(decimal amount)
    {
        if (amount > Balance) return false;
        Balance -= amount;
        return true;
    }
}

var acct = new BankAccount("Ada", 100m);
acct.Deposit(50m);
acct.Withdraw(30m);
bool blocked = acct.Withdraw(200m);

Console.WriteLine($"{acct.Owner}:{acct.Balance} overdrawn={acct.IsOverdrawn} blocked={blocked}");
=== tests
output | Prints updated account state | Ada:120 overdrawn=False blocked=False
expr | Updates Balance and blocks overdraft | $var("acct").Owner === "Ada" && $var("acct").Balance === 120 && $var("blocked") === false
code | Uses private set, computed property =>, and this | /\{\s*get;\s*private\s+set;\s*\}[\s\S]*=>[\s\S]*\bthis\./
