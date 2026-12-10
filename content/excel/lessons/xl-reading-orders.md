---
title: Fixing an Order Lookup Workbook
kind: theory_practice
xp: 10
---
=== theory
Lookup formulas fail in quiet ways. When you inherit a workbook with `VLOOKUP`s, check three things:
- **Match type.** Without the 4th argument (or with `TRUE`), `VLOOKUP` does an approximate match. On an unsorted list of codes it returns *some* row without any error, so wrong prices look perfectly normal.
- **Locked table.** Filled lookups need `$` around the table (`Products!$A$2:$C$5`); otherwise the table slides down and the last orders hit `#N/A`.
- **Totals.** Make sure a total adds the right column (line totals, not unit prices).

This workbook uses two sheets: `Products` holds the catalog and `Orders` holds the order lines.
=== task
Read both sheets in the starter, run it, and fix the `Orders` sheet so that:
1. `C2:C5` show the correct product names and `D2:D5` the correct prices (exact matches, locked table).
2. `E2:E5` stay quantity x price.
3. `Order total` (`B7`) adds up the line totals (expected 300).

Don't change the product catalog or the quantities.
=== hint
Add `FALSE` as the 4th argument, change `Products!A2:C5` to `Products!$A$2:$C$5`, and sum column E.
=== starter
[Products]
A1: SKU | Name | Price
A2: K-310 | Keyboard | 45
A3: M-120 | Mouse | 25
A4: H-550 | Headset | 80
A5: C-200 | Cable | 9

[Orders]
A1: SKU | Qty | Name | Price | Line total
A2: M-120 | 2
A3: C-200 | 5
A4: K-310 | 1
A5: H-550 | 2
C2:C5: =VLOOKUP(A2,Products!A2:C5,2)
D2:D5: =VLOOKUP(A2,Products!A2:C5,3)
E2:E5: =B2*D2
A7: Order total | =SUM(D2:D5)
=== solution
[Products]
A1: SKU | Name | Price
A2: K-310 | Keyboard | 45
A3: M-120 | Mouse | 25
A4: H-550 | Headset | 80
A5: C-200 | Cable | 9

[Orders]
A1: SKU | Qty | Name | Price | Line total
A2: M-120 | 2
A3: C-200 | 5
A4: K-310 | 1
A5: H-550 | 2
C2:C5: =VLOOKUP(A2,Products!$A$2:$C$5,2,FALSE)
D2:D5: =VLOOKUP(A2,Products!$A$2:$C$5,3,FALSE)
E2:E5: =B2*D2
A7: Order total | =SUM(E2:E5)
=== tests
expr | The catalog and quantities are unchanged | JSON.stringify($values("Products!C2:C5")) === "[45,25,80,9]" && JSON.stringify($values("Orders!B2:B5")) === "[2,5,1,2]"
expr | Product names are Mouse, Cable, Keyboard, Headset | JSON.stringify($values("Orders!C2:C5")) === JSON.stringify(["Mouse","Cable","Keyboard","Headset"])
expr | Prices are 25, 9, 45, 80 | JSON.stringify($values("Orders!D2:D5")) === "[25,9,45,80]"
expr | Line totals are 50, 45, 45, 160 | JSON.stringify($values("Orders!E2:E5")) === "[50,45,45,160]"
expr | The order total is 300 | $value("Orders!B7") === 300
expr | Lookups use an exact match | /,\s*(FALSE|0)\s*\)$/i.test($formula("Orders!D5") || "")
