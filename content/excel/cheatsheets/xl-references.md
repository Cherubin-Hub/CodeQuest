## References and the Fill Handle
- Filling a formula shifts relative references: `D2:D6: =B2*C2` gives `=B6*C6` in D6. Filling right shifts columns.
- `$` locks: `$F$1` absolute, `$A2` column locked, `B$1` row locked. Press F4 in Excel to cycle.
- Other sheets: `=Settings!B1`, `='Q1 Sales'!B2`. In CodeQuest, `[Orders]` switches sheets.
- Named cells: `name Fee = Settings!$B$2`, then `=C2+Fee` (names act like absolute references).
- Two-way tables: one formula `=$A2*B$1` fills a whole block.
