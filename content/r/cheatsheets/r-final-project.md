## Final Project: Sales Data Report
- Load with `read.csv(text = ...)`, clean with `df[!is.na(df$col), ]`, then add computed columns.
- Summarise with `tapply()`, rank with `order()` + `head()`, and report with `sprintf()` and `cat()`.
- Wrap reusable logic in validated functions (`stop()`) and handle failures with `tryCatch()`.
