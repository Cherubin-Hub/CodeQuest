## Vectors and Indexing
- Build vectors with `c()`, `a:b`, `seq(from, to, by =)`, `rep(x, times)`; `length(x)` counts elements.
- Math is vectorized and shorter vectors are recycled: `c(1, 2, 3, 4) * c(10, 100)`.
- Indexing starts at 1: `x[2]`, `x[c(1, 3)]`, `x[-1]` (drop), `x[length(x)]`, `x["name"]`.
- Comparisons give logical vectors: `x[x > 5]`, `sum(x > 5)`, `which(x > 5)`, `any()`, `all()`; combine with `&`, `|`, `!`.
