---
title: Approximate Lookups for Tiers
kind: theory_practice
xp: 10
---
=== theory
With `range_lookup` set to `TRUE` (or left out), `VLOOKUP` does an **approximate match**: it returns the row of the **largest value that is less than or equal to** the lookup value. That is perfect for tiers such as discounts, tax brackets or grade boundaries:

| Min order | Discount |
|---|---|
| 0 | 0% |
| 100 | 5% |
| 250 | 10% |
| 500 | 15% |

An order of 249.99 falls into the 100 row (5%); exactly 250 gets 10%.

Two rules for approximate lookups:
- The first column must be sorted **ascending** (smallest first).
- Start the table at the lowest possible value (here 0), or smaller lookups return `#N/A`.

Because missing values don't give an error, never use approximate match for codes or names.
=== task
The discount tiers are in `F2:G5`. The orders are in `A2:B6`.
1. Fill `C2:C6` with each order's discount using an approximate `VLOOKUP`.
2. Fill `D2:D6` with the net amount: amount x (1 - discount).
=== hint
`C2:C6: =VLOOKUP(B2,$F$2:$G$5,2,TRUE)` and `D2:D6: =B2*(1-C2)`.
=== setup
A1: Order | Amount | Discount | Net
A2: 1 | 80
A3: 2 | 100
A4: 3 | 249.99
A5: 4 | 620
A6: 5 | 250
F1: Min order | Discount
F2: 0 | 0%
F3: 100 | 5%
F4: 250 | 10%
F5: 500 | 15%
=== starter
# Exact match can't find 249.99 in the tier table
C2:C6: =VLOOKUP(B2,$F$2:$G$5,2,FALSE)
=== solution
C2:C6: =VLOOKUP(B2,$F$2:$G$5,2,TRUE)
D2:D6: =B2*(1-C2)
=== tests
expr | Discounts are 0, 5%, 5%, 15% and 10% | JSON.stringify($values("C2:C6")) === "[0,0.05,0.05,0.15,0.1]"
expr | An amount of exactly 250 gets the 10% tier | $value("C6") === 0.1
expr | Net amounts are calculated | $near("D2", 80) && $near("D3", 95) && $near("D4", 237.4905) && $near("D5", 527) && $near("D6", 225)
expr | Discounts use VLOOKUP | /^=VLOOKUP\(/.test($formula("C4") || "")
