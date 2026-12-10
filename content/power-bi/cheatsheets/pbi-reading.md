## Project Reading
- Test every measure in a filtered context (a category, a product, a month), not only at the grand total.
- Ask which table each aggregation scans and whether slicers filter that table.
- Check which filters each `CALCULATE` removes: `ALL(Product[Category])` leaves other Product filters active.
- Calculated columns need `CALCULATE` or a measure to see related rows; iterators over dimensions need context transition.
- Weighted averages are ratios of sums: `DIVIDE([Total Sales], [Units])`.
- Time functions take `'Date'[Date]`; check intervals and growth-rate denominators.
