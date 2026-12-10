## Introduction to R
- Expressions on their own line are auto-printed; `[1]` marks the first element of the vector.
- `print(x)` shows values (strings in quotes); `cat(...)` writes plain text and needs `"\n"` for a newline.
- Comments start with `#`. Assign with `x <- value`.
- Basic types: numeric (`3.5`), integer (`5L`), character (`"hi"`), logical (`TRUE`/`FALSE`). Check with `class()` / `typeof()`.
- Operators: `+ - * / ^`, integer division `%/%`, remainder `%%`. Helpers: `round(x, 2)`, `sqrt()`, `pi`.
