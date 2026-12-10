## Apply Family and Statistics
- `lapply()` returns a list; `sapply()` simplifies to a vector; `vapply(x, f, numeric(1))` checks the type.
- `Filter(f, x)`, `Reduce(f, x, accumulate = TRUE)`, `Map(f, x, y)`.
- `mean()`, `median()`, `sd()`, `var()`, `range()`, `quantile()`, `cumsum()`; add `na.rm = TRUE` to skip `NA`.
- Group summaries: `table()`, `tapply(x, group, f)`, `aggregate(y ~ group, data = df, FUN = f)`.
