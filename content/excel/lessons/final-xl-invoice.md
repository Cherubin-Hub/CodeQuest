---
title: Final Challenge: Customer Invoice
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine lookups across sheets, approximate tiers, a named tax rate and rounding into an invoice:
- `XLOOKUP` pulls item names and prices from the `Catalog` sheet.
- An approximate `VLOOKUP` finds the quantity discount tier.
- Line totals are rounded to cents with `ROUND`, so the printed lines add up exactly.
- A defined name `TaxRate` makes the tax formula read like a sentence.
=== task
The workbook has a `Catalog` sheet (`Code`, `Item`, `Unit price` in `A1:C5`) and an `Invoice` sheet: tax rate in `B1`, order lines in `A4:B7` (`Code`, `Qty`), discount tiers in `H4:I6`. Working on the `Invoice` sheet:
1. Define the name `TaxRate` for `Invoice!$B$1`.
2. `C4:C7`: the item name from the catalog with `XLOOKUP` (lock the ranges).
3. `D4:D7`: the unit price from the catalog with `XLOOKUP`.
4. `E4:E7`: the discount for the quantity, an approximate `VLOOKUP` on the tier table.
5. `F4:F7`: quantity x price x (1 - discount), rounded to 2 decimals.
6. `F9`: the subtotal; `F10`: the tax, `F9` x `TaxRate` rounded to 2 decimals; `F11`: the total.
=== hint
`C4:C7: =XLOOKUP(A4,Catalog!$A$2:$A$5,Catalog!$B$2:$B$5)`, `E4:E7: =VLOOKUP(B4,$H$4:$I$6,2,TRUE)`, `F10: =ROUND(F9*TaxRate,2)`.
=== setup
[Catalog]
A1: Code | Item | Unit price
A2: W-01 | Widget | 4.5
A3: G-02 | Gadget | 12
A4: S-03 | Sprocket | 0.8
A5: B-04 | Bracket | 2.25
[Invoice]
A1: Tax rate | 8.25%
A3: Code | Qty | Item | Unit price | Discount | Line total
A4: G-02 | 3
A5: S-03 | 250
A6: W-01 | 40
A7: B-04 | 12
H3: Min qty | Discount
H4: 0 | 0%
H5: 25 | 5%
H6: 100 | 12%
E9: Subtotal
E10: Tax
E11: Total
=== starter
[Invoice]
# Define TaxRate, then fill columns C to F and the totals
=== solution
[Invoice]
name TaxRate = $B$1
C4:C7: =XLOOKUP(A4,Catalog!$A$2:$A$5,Catalog!$B$2:$B$5)
D4:D7: =XLOOKUP(A4,Catalog!$A$2:$A$5,Catalog!$C$2:$C$5)
E4:E7: =VLOOKUP(B4,$H$4:$I$6,2,TRUE)
F4:F7: =ROUND(B4*D4*(1-E4),2)
F9: =SUM(F4:F7)
F10: =ROUND(F9*TaxRate,2)
F11: =F9+F10
=== tests
expr | Items are Gadget, Sprocket, Widget, Bracket | JSON.stringify($values("Invoice!C4:C7")) === JSON.stringify(["Gadget","Sprocket","Widget","Bracket"])
expr | Unit prices are 12, 0.8, 4.5, 2.25 | JSON.stringify($values("Invoice!D4:D7")) === "[12,0.8,4.5,2.25]"
expr | Discounts are 0, 12%, 5%, 0 | JSON.stringify($values("Invoice!E4:E7")) === "[0,0.12,0.05,0]"
expr | Line totals are 36, 176, 171, 27 | JSON.stringify($values("Invoice!F4:F7")) === "[36,176,171,27]"
expr | Subtotal 410, tax 33.83, total 443.83 | $value("Invoice!F9") === 410 && $value("Invoice!F10") === 33.83 && $near("Invoice!F11", 443.83)
expr | The tax uses the name TaxRate | $names().indexOf("TaxRate") >= 0 && /TaxRate/.test($formula("Invoice!F10") || "")
expr | Names and prices use XLOOKUP | /^=XLOOKUP\(/.test($formula("Invoice!C7") || "") && /^=XLOOKUP\(/.test($formula("Invoice!D7") || "")
