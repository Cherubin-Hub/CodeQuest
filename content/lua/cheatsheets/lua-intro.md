## Introduction to Lua
- `print(...)` converts each argument with `tostring` and prints them separated by tabs (`\t`).
- Use `--` for single-line comments and `--[[ ... ]]` for multi-line comments.
- Declare scoped variables with `local x = 10` — variables without `local` are global!
- Multi-assignment evaluates all right-hand values first: `local a, b = 1, 2` and `a, b = b, a`.
- Only `false` and `nil` are falsy in Lua — `0`, `""`, and `{}` are all **truthy**!
- Use `~=` for not-equal, `//` for floor division, `^` for power, `..` for string concatenation, and `#` for length.
