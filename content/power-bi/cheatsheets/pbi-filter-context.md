## Filter Context and CALCULATE
- The filter context comes from visual rows/columns, slicers and other visuals; filters combine with AND and flow through relationships.
- `VALUES(col)` = visible values; `HASONEVALUE(col)`; `SELECTEDVALUE(col, "alt")`; `ISFILTERED(col)`.
- `CALCULATE(expr, Product[Category] = "Bikes")` **overwrites** the filter on that column and keeps the others.
- `REMOVEFILTERS(Product)` / `ALL(Product)` remove filters; `ALLEXCEPT(Product, Product[Category])` keeps only the listed columns.
- `KEEPFILTERS(condition)` intersects with the existing filter instead of replacing it.
- `ALLSELECTED(Product)` restores the outer (slicer) selection: share of selected.
