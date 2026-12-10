## Iterators, Logic and Variables
- `SUMX(table, expr)` evaluates `expr` per row (row context) and adds the results; also `AVERAGEX`, `MINX`, `MAXX`, `COUNTX`.
- `FILTER(table, condition)` returns the rows where the condition is TRUE.
- Inside an iterator, use a measure (or `CALCULATE`) to get each row's own value: `MAXX(VALUES(Customer[Customer]), [Total Sales])`.
- `IF(cond, a [, b])`; `SWITCH(value, v1, r1, ..., else)`; `SWITCH(TRUE(), cond1, r1, cond2, r2, else)`.
- `&&`, `||`, `NOT`; `AND(a, b)` and `OR(a, b)` take exactly two arguments.
- `VAR name = expr ... RETURN result` evaluates each variable once; `FORMAT(x, "0.0%")` returns text.
