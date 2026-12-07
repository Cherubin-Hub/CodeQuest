---
title: Custom Exception Subclasses
kind: theory_practice
xp: 10
---
=== theory
For domain-specific failures, subclass `Exception` and forward the message to `: base(message)`:
```csharp
class InsufficientFundsException : Exception
{
    public decimal Shortfall { get; }

    public InsufficientFundsException(decimal shortfall)
        : base($"Short by {shortfall}")
    {
        Shortfall = shortfall;
    }
}
```
Callers can catch your custom type directly (`catch (InsufficientFundsException ex)`) or as a base `Exception`.
=== task
1. Define `class QuotaExceededException : Exception`:
   - `public int Limit { get; }`
   - Constructor `public QuotaExceededException(int limit) : base($"Quota limit {limit} exceeded")` storing `Limit = limit;`.
2. Write `int ConsumeQuota(int used, int amount, int limit)`:
   - If `amount <= 0`, `throw new InvalidOperationException("Amount must be positive");`.
   - If `used + amount > limit`, `throw new QuotaExceededException(limit);`.
   - Return `used + amount`.
3. In `Program.cs`, test `ConsumeQuota(8, 5, 10)` inside `try / catch (QuotaExceededException ex)` and print `$"Caught({ex.Limit}): {ex.Message}"`.
4. Also test `ConsumeQuota(2, 3, 10)` and print `$"Used={ok}"`.
=== hint
Pass the message to `: base($"Quota limit {limit} exceeded")` in the `QuotaExceededException` constructor.
=== starter
using System;

// Define QuotaExceededException : Exception and ConsumeQuota

// Test ConsumeQuota(8, 5, 10) in try/catch and ConsumeQuota(2, 3, 10)
=== solution
using System;

class QuotaExceededException : Exception
{
    public int Limit { get; }

    public QuotaExceededException(int limit)
        : base($"Quota limit {limit} exceeded")
    {
        Limit = limit;
    }
}

int ConsumeQuota(int used, int amount, int limit)
{
    if (amount <= 0) throw new InvalidOperationException("Amount must be positive");
    if (used + amount > limit) throw new QuotaExceededException(limit);
    return used + amount;
}

try
{
    ConsumeQuota(8, 5, 10);
}
catch (QuotaExceededException ex)
{
    Console.WriteLine($"Caught({ex.Limit}): {ex.Message}");
}

int ok = ConsumeQuota(2, 3, 10);
Console.WriteLine($"Used={ok}");
=== tests
output | Catches custom QuotaExceededException and prints valid usage | Caught(10): Quota limit 10 exceeded\nUsed=5
expr | Returns updated quota when within limit | $call("ConsumeQuota", 4, 2, 10) === 6
code | Subclasses Exception with base(message) | /class\s+QuotaExceededException\s*:\s*Exception[\s\S]*:\s*base\s*\(/
