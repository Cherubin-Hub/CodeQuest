## Joins and Missing Data
- `a.join(b, "key")` / `a.join(b, ["k1", "k2"])` keep one key column; `a.join(b, a.x == b.y)` keeps both.
- `how`: `"inner"` (default), `"left"`, `"right"`, `"full"`/`"outer"`, `"left_semi"` (rows of a with a match), `"left_anti"` (rows of a without one).
- Refer to duplicated names through the DataFrame (`orders.customer_id`) to avoid `AMBIGUOUS_REFERENCE`.
- `union` stacks by position; `unionByName(other, allowMissingColumns=True)` stacks by name. Neither removes duplicates.
- Nulls: test with `isNull()` / `isNotNull()`, never `== None`; aggregates skip nulls.
- `na.drop(how="any"|"all", thresh=n, subset=[...])`, `na.fill(0)`, `na.fill({"col": value})`, `F.coalesce(a, b, F.lit(x))`.
- After a left join, count a right-side column (`F.count("order_id")`), not `count("*")`.
