## Data Frames
- `data.frame(col1 = ..., col2 = ...)`; inspect with `nrow()`, `ncol()`, `names()`, `head()`.
- `df$col` is a column; `df[rows, cols]` selects both; `df[2, ]` is a row; `df[df$x > 3, ]` filters.
- Sort with `df[order(df$x), ]` or `df[order(-df$x), ]`; `subset(df, cond, select = c(a, b))`.
- New columns: `df$total <- df$a * df$b`; rename with `colnames(df)[1] <- "new"`.
