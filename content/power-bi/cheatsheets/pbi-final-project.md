## Final Project: Sales Dashboard Model
- Base measures first (sales, cost, orders, units), then derived measures that reference them.
- One stored attribute as a calculated column (`Sales[Order Size]`).
- Shares with `REMOVEFILTERS`, ranks with `RANKX` guarded by `HASONEVALUE`.
- YTD, prior year and YoY % on the marked `'Date'` table; a `SWITCH(TRUE(), ...)` status measure.
- Preview the visuals with `EVALUATE` queries and `ORDER BY`.
