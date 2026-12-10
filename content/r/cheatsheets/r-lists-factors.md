## Lists and Factors
- `list(a = 1, b = "x")` holds mixed types; read with `lst$a` or `lst[["a"]]`; `lst["a"]` is a sub-list.
- Add with `lst$new <- value`, remove with `lst$old <- NULL`; `names()`, `length()`, `unlist()`.
- `factor(x, levels = c(...))` stores categories; `levels()`, `nlevels()`, `as.integer()` for the codes.
- `table(f)` counts every level; `names(t)[which.max(t)]` finds the most common.
