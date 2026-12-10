---
title: Auditing a Payroll Sheet
kind: theory_practice
xp: 10
---
=== theory
Two more classic problems to look for when auditing a workbook:
- **Numbers stored as text.** A value typed as `'45` (or imported from another system) is text, even though it looks like a number. Excel left-aligns it and shows a small green triangle. `SUM`, `MIN` and `MAX` silently **skip** text in a range, so totals come out too low. Re-enter it as a real number.
- **Settings referenced relatively.** A threshold or rate at the top of the sheet must be referenced with `$` in every filled formula. A good test: look at the formula in the **last** row and check it still points at the settings cells.

Watch alignment in the console grid too: numbers are right-aligned, text is left-aligned.
=== task
The starter is a weekly payroll. Overtime starts after the hours in `B1`, paid at the multiplier in `B2`. Fix it so that:
1. Ben's hours (`B6`) are a real number (45), not text.
2. `Overtime pay` (`E5:E8`) is (hours - threshold) x rate x multiplier when hours exceed the threshold, otherwise 0, on **every** row.
3. `Total hours` (`B10`) and `Total gross` (`B11`) are correct (173 and 3814.75).
=== hint
Remove the apostrophe in `B6`, and lock `B1` and `B2` in column E: `=IF(B5>$B$1,(B5-$B$1)*C5*$B$2,0)`.
=== starter
A1: Overtime after (hours) | 40
A2: Overtime multiplier | 1.5
A4: Employee | Hours | Rate | Regular pay | Overtime pay | Gross
A5: Ana | 38 | 22
A6: Ben | '45 | 18.5
A7: Cara | 40 | 25
A8: Dev | 50 | 20
D5:D8: =MIN(B5,$B$1)*C5
E5:E8: =IF(B5>B1,(B5-B1)*C5*B2,0)
F5:F8: =D5+E5
A10: Total hours | =SUM(B5:B8)
A11: Total gross | =SUM(F5:F8)
=== solution
A1: Overtime after (hours) | 40
A2: Overtime multiplier | 1.5
A4: Employee | Hours | Rate | Regular pay | Overtime pay | Gross
A5: Ana | 38 | 22
A6: Ben | 45 | 18.5
A7: Cara | 40 | 25
A8: Dev | 50 | 20
D5:D8: =MIN(B5,$B$1)*C5
E5:E8: =IF(B5>$B$1,(B5-$B$1)*C5*$B$2,0)
F5:F8: =D5+E5
A10: Total hours | =SUM(B5:B8)
A11: Total gross | =SUM(F5:F8)
=== tests
expr | Ben's hours are the number 45 | $value("B6") === 45
expr | Regular pay is 836, 740, 1000, 800 | JSON.stringify($values("D5:D8")) === "[836,740,1000,800]"
expr | Overtime pay is 0, 138.75, 0, 300 | JSON.stringify($values("E5:E8")) === "[0,138.75,0,300]"
expr | The last overtime formula still points at the settings | /\$B\$1/.test($formula("E8") || "") && /\$B\$2/.test($formula("E8") || "")
expr | Total hours are 173 | $value("B10") === 173
expr | Total gross is 3814.75 | $near("B11", 3814.75)
