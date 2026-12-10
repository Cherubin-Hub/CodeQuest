---
title: VLOOKUP with Exact Match
kind: theory_practice
xp: 10
---
=== theory
`VLOOKUP` finds a value in the **first column** of a table and returns a value from the same row:

```text
=VLOOKUP(lookup_value, table_array, col_index_num, [range_lookup])
=VLOOKUP(A2, $F$2:$H$5, 3, FALSE)
```

- `lookup_value`: what to search for (e.g. a product code).
- `table_array`: the table; its **first column** must hold the codes.
- `col_index_num`: which column of the table to return, counting from 1 at the table's first column (not from column A of the sheet).
- `range_lookup`: `FALSE` for an **exact** match. Always use `FALSE` for codes, IDs and names.

If the code isn't found, the result is `#N/A`. Lock the table with `$` before filling down, or the table slides down and the top rows drop out of it.
=== task
The product table is in `F1:H5` (`Code`, `Product`, `Price`). The orders are in `A2:B5` (`Code`, `Qty`).
1. Fill `C2:C5` with the product name for each order's code.
2. Fill `D2:D5` with the price for each code.
3. Fill `E2:E5` with quantity x price.
=== hint
`C2:C5: =VLOOKUP(A2,$F$2:$H$5,2,FALSE)`; the price is column 3 of the table.
=== setup
A1: Code | Qty | Product | Price | Total
A2: P-300 | 2
A3: P-100 | 1
A4: P-400 | 3
A5: P-200 | 4
F1: Code | Product | Price
F2: P-100 | Desk | 150
F3: P-200 | Chair | 85
F4: P-300 | Lamp | 32.5
F5: P-400 | Shelf | 120
=== starter
# The table isn't locked: some rows end up with #N/A
C2:C5: =VLOOKUP(A2,F2:H5,2,FALSE)
=== solution
C2:C5: =VLOOKUP(A2,$F$2:$H$5,2,FALSE)
D2:D5: =VLOOKUP(A2,$F$2:$H$5,3,FALSE)
E2:E5: =B2*D2
=== tests
expr | Product names are Lamp, Desk, Shelf, Chair | JSON.stringify($values("C2:C5")) === JSON.stringify(["Lamp","Desk","Shelf","Chair"])
expr | Prices are 32.5, 150, 120, 85 | JSON.stringify($values("D2:D5")) === "[32.5,150,120,85]"
expr | Totals are 65, 150, 360, 340 | JSON.stringify($values("E2:E5")) === "[65,150,360,340]"
expr | Lookups use VLOOKUP with an exact match | /^=VLOOKUP\(.*,\s*(FALSE|0)\s*\)$/i.test($formula("D5") || "")
