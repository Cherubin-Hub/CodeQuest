---
title: Challenge: Account Transfer Validator
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `class` encapsulation, custom `Exception` subclasses, standard `ArgumentException` / `InvalidOperationException`, and `try / catch / finally` into an **Account Transfer Validator**.
=== task
1. Define `class InsufficientFundsException : Exception` with constructor `public InsufficientFundsException(string message) : base(message) { }`.
2. Define `class LedgerAccount`:
   - `public string Id { get; }`
   - `public decimal Balance { get; private set; }`
   - Constructor `public LedgerAccount(string id, decimal initial)` validating `!string.IsNullOrWhiteSpace(id)` (else `throw new ArgumentException("Id required");`).
   - `public void TransferTo(LedgerAccount target, decimal amount)`:
     - If `target == null`, `throw new ArgumentException("Target required");`.
     - If `amount <= 0m`, `throw new ArgumentException("Amount must be positive");`.
     - If `target.Id == Id`, `throw new InvalidOperationException("Cannot transfer to self");`.
     - If `amount > Balance`, `throw new InsufficientFundsException("Insufficient funds");`.
     - Subtract `amount` from `Balance` and add `amount` to `target.Balance`.
3. Create `var checking = new LedgerAccount("CHK", 100m);` and `var savings = new LedgerAccount("SAV", 50m);`.
4. Transfer `40m` from `checking` to `savings`.
5. Attempt transferring `200m` from `checking` to `savings` inside `try / catch (InsufficientFundsException ex) / finally` printing `$"Err: {ex.Message}"` and `"Audit complete"`.
6. Print `$"CHK={checking.Balance} SAV={savings.Balance}"`.
=== hint
Perform all four validation checks in `TransferTo` before mutating either account's `Balance` so failed transfers stay atomic.
=== starter
using System;

class InsufficientFundsException : Exception
{
    public InsufficientFundsException(string message) : base(message) { }
}

class LedgerAccount
{
    // Add Id, Balance, constructor, and TransferTo
}

var checking = new LedgerAccount("CHK", 100m);
var savings = new LedgerAccount("SAV", 50m);
// Perform valid transfer of 40m, catch failed transfer of 200m, and print balances
=== solution
using System;

class InsufficientFundsException : Exception
{
    public InsufficientFundsException(string message) : base(message) { }
}

class LedgerAccount
{
    public string Id { get; }
    public decimal Balance { get; private set; }

    public LedgerAccount(string id, decimal initial)
    {
        if (string.IsNullOrWhiteSpace(id)) throw new ArgumentException("Id required");
        Id = id;
        Balance = initial;
    }

    public void TransferTo(LedgerAccount target, decimal amount)
    {
        if (target == null) throw new ArgumentException("Target required");
        if (amount <= 0m) throw new ArgumentException("Amount must be positive");
        if (target.Id == Id) throw new InvalidOperationException("Cannot transfer to self");
        if (amount > Balance) throw new InsufficientFundsException("Insufficient funds");

        Balance -= amount;
        target.Balance += amount;
    }
}

var checking = new LedgerAccount("CHK", 100m);
var savings = new LedgerAccount("SAV", 50m);
checking.TransferTo(savings, 40m);

try
{
    checking.TransferTo(savings, 200m);
}
catch (InsufficientFundsException ex)
{
    Console.WriteLine($"Err: {ex.Message}");
}
finally
{
    Console.WriteLine("Audit complete");
}

Console.WriteLine($"CHK={checking.Balance} SAV={savings.Balance}");
=== tests
output | Catches InsufficientFundsException and preserves atomic balances | Err: Insufficient funds\nAudit complete\nCHK=60 SAV=90
expr | Updates checking and savings accurately | $var("checking").Balance === 60 && $var("savings").Balance === 90
code | Uses custom exception, InvalidOperationException, and finally | /InsufficientFundsException[\s\S]*InvalidOperationException[\s\S]*\bfinally\b/
