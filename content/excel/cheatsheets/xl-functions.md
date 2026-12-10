## Everyday Functions
- `=SUM(B2:B5)`, `=AVERAGE(B2:B5)`; ranges `B2:D5`; several arguments `=SUM(B2:B5, D2)`.
- `MIN`, `MAX`; `COUNT` (numbers only), `COUNTA` (non-empty), `COUNTBLANK` (empty).
- SUM/AVERAGE/MIN/MAX ignore text and empty cells in ranges; AVERAGE doesn't count blanks as 0.
- `ROUND(x, 2)` (halves away from zero), `ROUNDUP`, `ROUNDDOWN`, negative digits round to tens/hundreds; `ABS(x)`.
- Formatting changes the look; rounding changes the value. Nest: `=ROUND(AVERAGE(B2:D2),1)`.
