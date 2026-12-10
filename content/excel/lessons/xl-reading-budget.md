---
title: Reading a Household Budget
kind: theory_practice
xp: 10
---
=== theory
Most Excel work is reading and fixing workbooks someone else built. A reliable routine:
1. **Find the inputs**: typed numbers (income, amounts). They should appear once.
2. **Trace each formula**: what cells does it read? In Excel, **Formulas > Trace Precedents** draws arrows; pressing **Ctrl + `** shows every formula instead of its result.
3. **Check ranges**: does each `SUM` cover all the rows? A range that stops one row short is a classic bug.
4. **Check filled formulas**: compare the first and last row. Did a reference that should stay fixed slide down?
5. **Sanity-check results**: percentages should add up to about 100%, totals should match the data.
=== task
The starter is a complete monthly budget with two bugs. Read it, run it, and fix it:
1. `Total expenses` (`B11`) must include **every** expense row (expected 3055).
2. `Left over` (`B12`) is income minus total expenses (expected 1145; it updates once B11 is fixed).
3. `% of income` (`C4:C9`) must divide each amount by the income in `B2` on every row.

Keep the data (income and amounts) as it is.
=== hint
Is `Savings` inside the SUM range? And what happens to `B2` when `C4` is filled down to `C9`?
=== starter
A1: Monthly Budget
A2: Income | 4200
A3: Expense | Amount | % of income
A4: Rent | 1500
A5: Groceries | 520
A6: Transport | 180
A7: Utilities | 210
A8: Phone | 45
A9: Savings | 600
A11: Total expenses | =SUM(B4:B8)
A12: Left over | =B2-B11
C4:C9: =B4/B2
=== solution
A1: Monthly Budget
A2: Income | 4200
A3: Expense | Amount | % of income
A4: Rent | 1500
A5: Groceries | 520
A6: Transport | 180
A7: Utilities | 210
A8: Phone | 45
A9: Savings | 600
A11: Total expenses | =SUM(B4:B9)
A12: Left over | =B2-B11
C4:C9: =B4/$B$2
=== tests
expr | The data is unchanged | $value("B2") === 4200 && JSON.stringify($values("B4:B9")) === "[1500,520,180,210,45,600]"
expr | Total expenses include every row (3055) | $value("B11") === 3055
expr | Left over is 1145 | $value("B12") === 1145
expr | Percentages divide by the income on every row | $near("C4", 1500 / 4200) && $near("C5", 520 / 4200) && $near("C9", 600 / 4200)
expr | The percentages add up to total expenses / income | Math.abs($eval("=SUM(C4:C9)") - 3055 / 4200) < 1e-9
