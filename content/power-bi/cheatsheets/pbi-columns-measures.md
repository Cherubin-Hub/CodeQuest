## Calculated Columns vs Measures
- **Calculated column** `Sales[Profit] = Sales[Amount] - Sales[Cost]`: evaluated per row (row context) at refresh and stored.
- **Measure** `Total Profit = SUM(Sales[Profit])`: evaluated at query time in the filter context of each cell; not stored.
- Use columns to slice, filter or group by; use measures for totals, averages and ratios.
- A row context is not a filter: `SUM` inside a calculated column returns the grand total.
- `CALCULATE(...)` or a measure reference performs **context transition**: the current row becomes a filter.
