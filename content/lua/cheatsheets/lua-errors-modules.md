## Math, Errors, and Modules
- `math` provides `math.floor`, `math.ceil`, `math.abs`, `math.max`, `math.min`, `math.sqrt`, and `math.type` (`"integer"` vs `"float"`).
- Signal errors with `error(msg)` or validate preconditions with `assert(cond, msg)`.
- Trap errors without crashing using `local ok, res = pcall(fn, ...)` or `xpcall(fn, handler, ...)`.
- Inspect runtime types with `type(v)` and convert values with `tonumber(v)` and `tostring(v)`.
- Organize code across files by returning a module table (`return M`) and loading it via `local M = require("models")`.
