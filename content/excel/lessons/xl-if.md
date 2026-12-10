---
title: Comparisons and IF
kind: theory_practice
xp: 10
---
=== theory
A **comparison** gives `TRUE` or `FALSE`:

| Operator | Meaning | Example |
|---|---|---|
| `=` | equal | `=A2="Paid"` |
| `<>` | not equal | `=A2<>0` |
| `>` `<` | greater / less than | `=B2>100` |
| `>=` `<=` | or equal | `=B2>=100` |

Text comparisons ignore case: `="paid"="PAID"` is `TRUE`.

`IF` picks one of two results based on a test:

```text
=IF(logical_test, value_if_true, value_if_false)
=IF(B2>=100, 0, 7.5)            free shipping from 100
=IF(C2, "Paid", "Due")          C2 already holds TRUE/FALSE
```

Text results go in double quotes. Without quotes, `=IF(C2, Paid, Due)` makes Excel look for names called `Paid` and `Due`, and you get `#NAME?`.
=== task
The sheet lists five orders: `Amount` in column B and `Paid` (TRUE/FALSE) in column C, rows 2 to 6.
1. Header `Big order?` in `D1`; fill `D2:D6` with a comparison that is TRUE when the amount is at least 100.
2. Header `Shipping` in `E1`; fill `E2:E6` with an `IF`: 0 when the amount is at least 100, otherwise 7.5.
3. Header `Status` in `F1`; fill `F2:F6` with `"Paid"` when column C is TRUE, otherwise `"Due"`.
=== hint
`D2:D6: =B2>=100`, `E2:E6: =IF(B2>=100,0,7.5)`, `F2:F6: =IF(C2,"Paid","Due")`.
=== setup
A1: Order | Amount | Paid
A2: 1001 | 120 | TRUE
A3: 1002 | 45 | FALSE
A4: 1003 | 100 | TRUE
A5: 1004 | 99.99 | FALSE
A6: 1005 | 250 | FALSE
=== starter
D1: Big order?
E1: Shipping
F1: Status
=== solution
D1: Big order?
D2:D6: =B2>=100
E1: Shipping
E2:E6: =IF(B2>=100,0,7.5)
F1: Status
F2:F6: =IF(C2,"Paid","Due")
=== tests
expr | D2:D6 compare each amount with 100 | JSON.stringify($values("D2:D6")) === "[true,false,true,false,true]"
expr | An amount of exactly 100 counts as big | $value("D4") === true && $value("E4") === 0
expr | Shipping is 0 or 7.5 | JSON.stringify($values("E2:E6")) === "[0,7.5,0,7.5,0]"
expr | Shipping uses IF | /^=IF\(/.test($formula("E6") || "")
expr | Status shows Paid or Due | JSON.stringify($values("F2:F6")) === JSON.stringify(["Paid","Due","Paid","Due","Due"])
