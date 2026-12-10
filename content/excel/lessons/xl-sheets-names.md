---
title: Other Sheets and Named Cells
kind: theory_practice
xp: 10
---
=== theory
Real workbooks spread data over several sheets (the tabs at the bottom of the Excel window). To reference a cell on another sheet, put the sheet name and `!` in front of it:

```text
=Settings!B1
='Q1 Sales'!B2      (quotes are needed when the name has spaces)
```

In CodeQuest, a line like `[Orders]` switches to that sheet: every line after it goes on the `Orders` sheet, until the next `[...]` line. Without a header your lines go on `Sheet1`.

**Named cells.** Instead of `$B$2` you can give a cell a meaningful name with the **Name Box** (left of the formula bar) or **Formulas > Name Manager**. A name always points at the same cell, so it behaves like an absolute reference and makes formulas readable: `=C2+Fee`. In CodeQuest you define a name with a `name` line; the reference is read on the current sheet unless you add a sheet name:

```text
name Fee = Settings!$B$2
```
=== task
The workbook has a `Settings` sheet (`B1` = exchange rate 0.92, `B2` = fee 2.5) and an `Orders` sheet with USD amounts in `B2:B4`. Work on the `Orders` sheet:
1. Header `EUR` in `C1`; fill `C2:C4` with the USD amount times the exchange rate on `Settings` (lock it with `$`).
2. Define a name `Fee` for `Settings!$B$2`.
3. Header `EUR + fee` in `D1`; fill `D2:D4` with the EUR amount plus `Fee`.
=== hint
Start your file with `[Orders]`. Then `C2:C4: =B2*Settings!$B$1`, `name Fee = Settings!$B$2`, `D2:D4: =C2+Fee`.
=== setup
[Settings]
A1: Exchange rate | 0.92
A2: Fee | 2.5
[Orders]
A1: Order | USD
A2: A-1001 | 120
A3: A-1002 | 75.5
A4: A-1003 | 310
=== starter
[Orders]
C1: EUR
=== solution
[Orders]
C1: EUR
C2:C4: =B2*Settings!$B$1
name Fee = Settings!$B$2
D1: EUR + fee
D2:D4: =C2+Fee
=== tests
expr | Orders!C2:C4 convert USD to EUR | $near("Orders!C2", 110.4) && $near("Orders!C3", 69.46) && $near("Orders!C4", 285.2)
expr | The conversion reads the rate from the Settings sheet | /Settings!\$B\$1/.test($formula("Orders!C4") || "")
expr | A name called Fee is defined | $names().indexOf("Fee") >= 0
expr | Orders!D2:D4 add the fee | $near("Orders!D2", 112.9) && $near("Orders!D3", 71.96) && $near("Orders!D4", 287.7)
expr | D4 uses the name Fee | /Fee/.test($formula("Orders!D4") || "")
expr | Headers EUR and EUR + fee are in place | $value("Orders!C1") === "EUR" && $value("Orders!D1") === "EUR + fee"
