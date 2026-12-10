---
title: Reading Excel Errors
kind: theory_practice
xp: 10
---
=== theory
When a formula can't produce a value, Excel shows an **error value**. Each one points at a different cause:

| Error | Usual cause |
|---|---|
| `#DIV/0!` | dividing by zero or by an empty cell |
| `#N/A` | a lookup didn't find the value |
| `#VALUE!` | wrong type, e.g. `="abc"+1` |
| `#REF!` | a reference that doesn't exist (deleted cells, a column index past the table) |
| `#NAME?` | a misspelled function or name, or text without quotes |
| `#SPILL!` | a dynamic array can't spill because cells are in the way |
| `#NUM!` | an impossible number, e.g. `=SQRT(-1)` |

Errors **propagate**: any formula that uses an error cell also shows the error. So always fix the *first* error in the chain, and fix the cause rather than hiding it.
=== task
The sheet holds three products with revenue in `B2:B4`. Each formula in the starter shows an error. Fix them:
1. `E2` should total the revenue (expected 2150).
2. `E3` should add the Coffee and Tea revenue (expected 1840).
3. `E4` should look up the revenue for `Tea` (expected 640).
4. `E5` should show `Big` when the Cocoa revenue is over 100, otherwise `Small`.
=== hint
Look for a misspelled function, a text cell used in arithmetic, a column number past the end of the table, and text without quotes.
=== setup
A1: Product | Revenue
A2: Coffee | 1200
A3: Tea | 640
A4: Cocoa | 310
D2: Total revenue
D3: Coffee + Tea
D4: Tea revenue
D5: Cocoa size
=== starter
E2: =SUMM(B2:B4)
E3: =B2+A3
E4: =VLOOKUP("Tea",A2:B4,3,FALSE)
E5: =IF(B4>100,Big,"Small")
=== solution
E2: =SUM(B2:B4)
E3: =B2+B3
E4: =VLOOKUP("Tea",A2:B4,2,FALSE)
E5: =IF(B4>100,"Big","Small")
=== tests
expr | E2 totals the revenue (2150) | $value("E2") === 2150
expr | E3 adds Coffee and Tea (1840) | $value("E3") === 1840
expr | E4 finds Tea's revenue (640) | $value("E4") === 640 && /VLOOKUP\(/.test($formula("E4") || "")
expr | E5 shows Big | $value("E5") === "Big" && /IF\(/.test($formula("E5") || "")
expr | No cell in E2:E5 shows an error | $values("E2:E5").every(function (v) { return !/^#/.test(String(v)); })
