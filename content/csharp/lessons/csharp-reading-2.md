---
title: Reading a Pricing Service
kind: theory_practice
xp: 10
---
=== theory
Service files often encapsulate business rules with `enum`s, `Dictionary` lookups, and `switch` expressions so `Program.cs` stays concise and declarative.
=== task
Read `Pricing.cs` and complete `Program.cs`:
1. Use `PricingEngine.GetQuote("PRO", CustomerTier.Vip)` into `var vipQuote`.
2. Use `PricingEngine.GetQuote("STARTER", CustomerTier.Standard)` into `var starterQuote`.
3. Print `$"VIP={vipQuote} STARTER={starterQuote}"`.
=== hint
Notice `PricingEngine` is a `static class` with `GetQuote(string planCode, CustomerTier tier)`.
=== starter
==> Pricing.cs <==
using System.Collections.Generic;

public enum CustomerTier
{
    Standard,
    Vip
}

public static class PricingEngine
{
    private static readonly Dictionary<string, decimal> BaseRates = new()
    {
        ["STARTER"] = 20m,
        ["PRO"] = 100m
    };

    public static decimal GetQuote(string planCode, CustomerTier tier)
    {
        decimal basePrice = BaseRates.GetValueOrDefault(planCode, 0m);
        return tier switch
        {
            CustomerTier.Vip => basePrice * 0.8m,
            _ => basePrice
        };
    }
}

==> Program.cs <==
using System;

// Call PricingEngine.GetQuote for ("PRO", Vip) and ("STARTER", Standard) and print
=== solution
==> Pricing.cs <==
using System.Collections.Generic;

public enum CustomerTier
{
    Standard,
    Vip
}

public static class PricingEngine
{
    private static readonly Dictionary<string, decimal> BaseRates = new()
    {
        ["STARTER"] = 20m,
        ["PRO"] = 100m
    };

    public static decimal GetQuote(string planCode, CustomerTier tier)
    {
        decimal basePrice = BaseRates.GetValueOrDefault(planCode, 0m);
        return tier switch
        {
            CustomerTier.Vip => basePrice * 0.8m,
            _ => basePrice
        };
    }
}

==> Program.cs <==
using System;

var vipQuote = PricingEngine.GetQuote("PRO", CustomerTier.Vip);
var starterQuote = PricingEngine.GetQuote("STARTER", CustomerTier.Standard);
Console.WriteLine($"VIP={vipQuote} STARTER={starterQuote}");
=== tests
output | Prints VIP and STARTER quotes | VIP=80 STARTER=20
expr | Stores expected quotes | $var("vipQuote") === 80 && $var("starterQuote") === 20
code | Calls PricingEngine.GetQuote with CustomerTier | /PricingEngine\.GetQuote\([\s\S]*CustomerTier\./
