## Error Handling
- `stop("msg")` raises an error; `warning("msg")` signals a problem but continues.
- `tryCatch(expr, error = function(e) ..., warning = function(w) ..., finally = ...)`.
- `conditionMessage(e)` gives the message text; the handler's value becomes the result.
- `suppressWarnings()` silences expected warnings, such as `as.numeric("abc")`.
