## Strings
- `paste(a, b)` joins with a space, `paste0()` with nothing, `collapse =` merges a vector into one string.
- `nchar()`, `toupper()`, `tolower()`, `substr(x, start, stop)`, `trimws()`.
- `strsplit(x, " ")[[1]]` splits one string; `gsub()`/`sub()` replace, `grepl()` tests a pattern.
- `sprintf("%.2f", x)`, `%d`, `%s`, `%-10s`; `format(x, nsmall = 2)`, `format(x, big.mark = ",")`.
