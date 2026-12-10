---
title: Absolute References with $
kind: theory_practice
xp: 10
---
=== theory
Relative references are great until a formula must always point at **one fixed cell**, such as a tax rate. Fill `=B2*(1+F1)` down and Excel shifts `F1` too: row 3 gets `F2`, row 4 gets `F3`, and those cells are empty, so the tax silently disappears.

A dollar sign **locks** part of a reference:

| Reference | When filled down/right |
|---|---|
| `F1` | row and column both shift (relative) |
| `$F$1` | never shifts (absolute) |
| `$F1` | column locked, row shifts (mixed) |
| `F$1` | row locked, column shifts (mixed) |

In Excel, click a reference in the formula bar and press **F4** to cycle through these four forms.

```text
C2:C5: =B2*(1+$F$1)
```

Now every row multiplies by the same rate in `F1`.
=== task
The sheet has prices in `B2:B5` and a tax rate of 7.5% in `F1`. The starter's fill is broken: only row 2 includes tax.
1. Fix `C2:C5` (price including tax) so every row uses the rate in `F1`.
2. Add the header `Tax` in `D1` and fill `D2:D5` with just the tax amount (price x rate), again locking the rate cell.
=== hint
Lock the rate with `$F$1`: `C2:C5: =B2*(1+$F$1)` and `D2:D5: =B2*$F$1`.
=== setup
A1: Item | Price | Price incl. tax
A2: Backpack | 20
A3: Boots | 45
A4: Water bottle | 12.8
A5: Tent | 99
E1: Tax rate | 7.5%
=== starter
# Only C2 comes out right. Why?
C2:C5: =B2*(1+F1)
=== solution
C2:C5: =B2*(1+$F$1)
D1: Tax
D2:D5: =B2*$F$1
=== tests
expr | Every price includes 7.5% tax | $near("C2", 21.5) && $near("C3", 48.375) && $near("C4", 13.76) && $near("C5", 106.425)
expr | The filled formula in C5 still points at $F$1 | /\$F\$1/.test($formula("C5") || "")
expr | D1 holds the header Tax | $value("D1") === "Tax"
expr | D2:D5 hold the tax amounts | $near("D2", 1.5) && $near("D3", 3.375) && $near("D4", 0.96) && $near("D5", 7.425)
expr | D5 also locks the rate cell | /\$F\$1/.test($formula("D5") || "")
